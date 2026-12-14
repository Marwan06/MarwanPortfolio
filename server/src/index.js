import 'dotenv/config';
import path from 'node:path';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { closeDatabase, connectDatabase, databaseState } from './db.js';
import routes from './routes.js';
import { errorHandler } from './middleware.js';

const app = express();
// The API may run behind a reverse proxy (Render, Railway, etc.).
app.set('trust proxy', 1);
const port = Number(process.env.PORT) || 5000;
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:3000').split(',').map((origin) => origin.trim()).filter(Boolean);

app.disable('x-powered-by');
app.use((_request, response, next) => { response.setHeader('Cache-Control', 'no-store'); next(); });
app.use(helmet({
  // Uploaded project images are served by the API origin and displayed by the frontend origin.
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));
app.use(cors({ origin(origin, callback) {
  if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
  return callback(new Error('Origin is not allowed by CORS.'));
} }));
app.use(express.json({ limit: '32kb' }));
app.get('/api/health', (_request, response) => {
  const dbConnected = databaseState() === 1;
  response.status(dbConnected ? 200 : 503).json({ status: dbConnected ? 'ok' : 'database_disconnected', database: dbConnected ? 'connected' : 'disconnected' });
});
app.use('/uploads', express.static(path.resolve(process.env.UPLOAD_DIR || 'uploads'), { maxAge: '30d', immutable: true }));
app.use('/api', routes);
app.use((_request, _response, next) => {
  const error = new Error('Route not found.');
  error.status = 404;
  next(error);
});
app.use(errorHandler);

let shuttingDown = false;
const server = app.listen(port, '0.0.0.0', () => console.info(`Backend listening on port ${port}.`));
connectDatabase().catch((error) => console.error(`MongoDB connection failed: ${error.message}`));

async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.info(`${signal} received; closing server.`);
  const forceTimer = setTimeout(() => process.exit(1), 10_000);
  forceTimer.unref();
  server.close(async (error) => {
    try {
      await closeDatabase();
      clearTimeout(forceTimer);
      process.exit(error ? 1 : 0);
    } catch (closeError) {
      console.error('Shutdown failed:', closeError);
      process.exit(1);
    }
  });
}
process.once('SIGINT', () => void shutdown('SIGINT'));
process.once('SIGTERM', () => void shutdown('SIGTERM'));
