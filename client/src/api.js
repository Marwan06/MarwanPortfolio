const TOKEN_KEY = 'marwanfolio_demo_token';
const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
export const getToken = () => sessionStorage.getItem(TOKEN_KEY);
export const setToken = (token) => sessionStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => sessionStorage.removeItem(TOKEN_KEY);

async function request(path, { method = 'GET', body, auth = false, multipart = false } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined && !multipart) headers['Content-Type'] = 'application/json';
  if (auth && getToken()) headers.Authorization = `Bearer ${getToken()}`;
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, { method, headers, ...(body !== undefined ? { body: multipart ? body : JSON.stringify(body) } : {}) });
  } catch (error) {
    throw new Error('Could not reach the server. Please try again.');
  }
  if (response.status === 401 && auth) {
    clearToken();
    window.dispatchEvent(new Event('auth:expired'));
    throw new Error('Your session expired. Please sign in again.');
  }
  if (!response.ok) {
    let message = `Request failed (${response.status}).`;
    try { const payload = await response.json(); message = payload.message || payload.error || message; } catch { /* response may not contain JSON */ }
    throw new Error(message);
  }
  if (response.status === 204) return null;
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

export const api = {
  getProjects: () => request('/api/projects'),
  getSettings: () => request('/api/settings'),
  updateSettings: (data) => request('/api/settings', { method: 'PUT', body: data, auth: true }),
  uploadMedia: (file) => { const body = new FormData(); body.append('file', file); return request('/api/uploads', { method: 'POST', body, auth: true, multipart: true }); },
  createProject: (data) => request('/api/projects', { method: 'POST', body: data, auth: true }),
  updateProject: (id, data) => request(`/api/projects/${encodeURIComponent(id)}`, { method: 'PUT', body: data, auth: true }),
  deleteProject: (id) => request(`/api/projects/${encodeURIComponent(id)}`, { method: 'DELETE', auth: true }),
  login: (email, password) => request('/api/auth/login', { method: 'POST', body: { email, password } }),
  getMessages: () => request('/api/messages', { auth: true }),
  markMessageRead: (id) => request(`/api/messages/${encodeURIComponent(id)}`, { method: 'PATCH', body: { isRead: true }, auth: true }),
  deleteMessage: (id) => request(`/api/messages/${encodeURIComponent(id)}`, { method: 'DELETE', auth: true }),
  sendMessage: (data) => request('/api/messages', { method: 'POST', body: data })
};
