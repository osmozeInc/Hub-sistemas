export const API_BASE = import.meta.env.VITE_API_URL + 'api/workspace';

// Wrapper que injeta automaticamente o Token de Login em todas as chamadas
export const apiFetch = (url, options = {}) => {
  const token = localStorage.getItem('sev_auth_token');
  const headers = {
    Accept: 'application/json',
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };
  return fetch(url, { ...options, headers });
};
