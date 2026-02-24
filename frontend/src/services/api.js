import axios from 'axios';

const api = axios.create({ baseURL: 'http://localhost:8080/api' });

export const rawMaterialsApi = {
  getAll: () => api.get('/raw-materials').then(r => r.data),
  getById: (id) => api.get(`/raw-materials/${id}`).then(r => r.data),
  create: (data) => api.post('/raw-materials', data).then(r => r.data),
  update: (id, data) => api.put(`/raw-materials/${id}`, data).then(r => r.data),
  delete: (id) => api.delete(`/raw-materials/${id}`),
};

export const productsApi = {
  getAll: () => api.get('/products').then(r => r.data),
  getById: (id) => api.get(`/products/${id}`).then(r => r.data),
  create: (data) => api.post('/products', data).then(r => r.data),
  update: (id, data) => api.put(`/products/${id}`, data).then(r => r.data),
  delete: (id) => api.delete(`/products/${id}`),
  getProductionSuggestion: () => api.get('/products/production-suggestion').then(r => r.data),
};
