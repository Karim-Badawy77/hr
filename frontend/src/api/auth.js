import { request } from './employees.js';

export const getSession = () => request('/auth/session');
export const logout = () => request('/auth/logout', { method: 'POST' });
export const login = (username, password) => request('/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ username, password }),
});
