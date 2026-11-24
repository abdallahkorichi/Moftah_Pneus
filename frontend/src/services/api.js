import axios from 'axios';

// In dev, Vite proxies /api to http://localhost:5000. In prod, VITE_API_BASE_URL can override.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  withCredentials: true, // Always include HttpOnly auth cookie
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
