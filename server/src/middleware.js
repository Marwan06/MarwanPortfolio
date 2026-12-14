import jwt from 'jsonwebtoken';

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function requireFields(body, fields) {
  for (const field of fields) {
    if (typeof body[field] !== 'string' || !body[field].trim()) {
      throw new ApiError(400, `${field} is required.`);
    }
  }
}

export function validateUrl(value, field, { optional = false } = {}) {
  if (optional && (value === undefined || value === '')) return;
  try {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol)) throw new Error();
  } catch {
    throw new ApiError(400, `${field} must be a valid http(s) URL.`);
  }
}

export function requireAdmin(request, _response, next) {
  const token = request.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token || !process.env.JWT_SECRET) return next(new ApiError(401, 'Authentication required.'));
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    request.adminId = payload.sub;
    next();
  } catch {
    next(new ApiError(401, 'Invalid or expired token.'));
  }
}

export function errorHandler(error, _request, response, _next) {
  if (response.headersSent) return;
  if (error.name === 'CastError') return response.status(400).json({ error: 'Invalid identifier.' });
  if (error.name === 'ValidationError') return response.status(400).json({ error: error.message });
  if (error.code === 11000) return response.status(409).json({ error: 'Record already exists.' });
  if (error.type === 'entity.too.large') return response.status(413).json({ error: 'Request body is too large.' });
  const status = Number.isInteger(error.status) ? error.status : 500;
  if (status >= 500) console.error(error);
  response.status(status).json({ error: status >= 500 ? 'Internal server error.' : error.message });
}
