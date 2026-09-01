import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (name, email, password) => 
    api.post('/auth/register', { name, email, password }),
  login: (email, password) => 
    api.post('/auth/login', { email, password }),
  getCurrentUser: () => 
    api.get('/auth/me')
};

export const workspaceAPI = {
  getAll: () => 
    api.get('/workspaces'),
  getById: (id) => 
    api.get(`/workspaces/${id}`),
  create: (name, description) => 
    api.post('/workspaces', { name, description }),
  update: (id, data) => 
    api.patch(`/workspaces/${id}`, data),
  addMember: (id, email) => 
    api.post(`/workspaces/${id}/members`, { email })
};

export const projectAPI = {
  getAll: (workspaceId) => 
    api.get('/projects', { params: { workspace: workspaceId } }),
  create: (data) => 
    api.post('/projects', data),
  update: (id, data) => 
    api.patch(`/projects/${id}`, data),
  delete: (id) => 
    api.delete(`/projects/${id}`)
};

export const taskAPI = {
  getAll: (workspaceId, projectId = null, status = null) => {
    const params = { workspace: workspaceId };
    if (projectId) params.project = projectId;
    if (status) params.status = status;
    return api.get('/tasks', { params });
  },
  create: (data) => 
    api.post('/tasks', data),
  update: (id, data) => 
    api.patch(`/tasks/${id}`, data),
  delete: (id) => 
    api.delete(`/tasks/${id}`)
};

export const announcementAPI = {
  getAll: (workspaceId) => 
    api.get('/announcements', { params: { workspace: workspaceId } }),
  create: (data) => 
    api.post('/announcements', data)
};

export default api;
