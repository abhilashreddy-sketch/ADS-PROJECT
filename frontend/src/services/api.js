import axios from 'axios';

export const API_BASE =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '') ||
  (import.meta.env.PROD ? '' : 'http://localhost:5000');

const client = axios.create({
  baseURL: API_BASE,
  timeout: 180000,
  headers: { 'Content-Type': 'application/json' },
});

export const api = {
  health: () => client.get('/api/health').then((r) => r.data),
  engineDemo: () => client.get('/api/engine-demo').then((r) => r.data),

  // Properties CRUD
  getProperties: (params = {}) => client.get('/api/properties', { params }).then((r) => r.data),
  getProperty: (id, tree = 'avl') =>
    client.get(`/api/properties/${id}`, { params: { tree } }).then((r) => r.data),
  createProperty: (data) => client.post('/api/properties', data).then((r) => r.data),
  updateProperty: (id, data) => client.put(`/api/properties/${id}`, data).then((r) => r.data),
  deleteProperty: (id) => client.delete(`/api/properties/${id}`).then((r) => r.data),

  // Trees
  getAllTrees: () => client.get('/api/trees').then((r) => r.data),
  getTree: (type) => client.get(`/api/trees/${type}`).then((r) => r.data),
  insertKey: (type, payload) => client.post(`/api/trees/${type}/insert`, payload).then((r) => r.data),
  searchKey: (type, id) => client.post(`/api/trees/${type}/search`, { id }).then((r) => r.data),
  deleteKey: (type, id) => client.post(`/api/trees/${type}/delete`, { id }).then((r) => r.data),
  rangeQuery: (type, lo, hi) =>
    client.post(`/api/trees/${type}/range`, { lo, hi }).then((r) => r.data),
  traversal: (type, order) =>
    client.get(`/api/trees/${type}/traversal`, { params: { order } }).then((r) => r.data),
  minmax: (type, id = 0) => client.post(`/api/trees/${type}/minmax`, { id }).then((r) => r.data),
  resetTrees: () => client.post('/api/trees/reset').then((r) => r.data),

  // Validation
  getValidation: () => client.get('/api/validation').then((r) => r.data),
  runValidation: () => client.post('/api/validation/run').then((r) => r.data),

  // Benchmarks
  runBenchmark: (payload) => client.post('/api/benchmark/run', payload).then((r) => r.data),
  getBenchmarks: () => client.get('/api/benchmark/results').then((r) => r.data),
};

export function formatINR(value) {
  const n = Number(value) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n);
}
