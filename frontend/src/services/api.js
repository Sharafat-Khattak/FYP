import axios from 'axios';

const API_BASE_URL = 'http://localhost:5128/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to attach auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Sample Entity API calls
export const sampleApi = {
  getAll: () => api.get('/sample'),
  getById: (id) => api.get(`/sample/${id}`),
  create: (data) => api.post('/sample', data),
  update: (id, data) => api.put(`/sample/${id}`, data),
  delete: (id) => api.delete(`/sample/${id}`),
};

export default api;

