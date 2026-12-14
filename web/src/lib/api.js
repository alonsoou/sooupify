const TOKEN_KEY = 'sooupify_token';
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY));

export class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

import { DEMO } from './env.js';

export async function api(path, { method = 'GET', body, auth = true } = {}) {
  if (DEMO) {
    const { demoApi } = await import('../demo/demoApi.js');
    try { return await demoApi(path, { method, body }); } catch (e) {
      if (e.status === 401 && auth && getToken()) { setToken(null); window.dispatchEvent(new Event('sooupify:logout')); }
      throw e;
    }
  }
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = getToken();
  if (auth && token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`/api${path}`, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && auth && token) { setToken(null); window.dispatchEvent(new Event('sooupify:logout')); }
    throw new ApiError(res.status, data.error || 'Error de red');
  }
  return data;
}

export function uploadImage(file) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) return reject(new Error('Selecciona una imagen'));
    if (file.size > 8 * 1024 * 1024) return reject(new Error('La imagen supera 8 MB'));
    const reader = new FileReader();
    reader.onload = () => api('/uploads', { method: 'POST', body: { dataUrl: reader.result } }).then((d) => resolve(d.url), reject);
    reader.onerror = () => reject(new Error('No se pudo leer el archivo'));
    reader.readAsDataURL(file);
  });
}
