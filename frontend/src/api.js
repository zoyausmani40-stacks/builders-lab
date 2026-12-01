import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL 
  ? `${import.meta.env.VITE_API_URL}/api` 
  : 'https://civicgrid-backend-hr2m.onrender.com';

const api = axios.create({ baseURL });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('civicgrid_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
