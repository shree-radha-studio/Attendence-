import axios from 'axios';

const api = axios.create({
  baseURL: 'http://127.0.0.1:5001/api',
  withCredentials: true,
});

// Add a request interceptor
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

export const authService = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  getProfile: () => api.get('/auth/profile'),
  logout: () => api.post('/auth/logout'),
};

export const attendanceService = {
  checkIn: (formData) => api.post('/attendance/check-in', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  checkOut: (data) => api.post('/attendance/check-out', data),
  logLocation: (data) => api.post('/attendance/log-location', data),
  getMyHistory: () => api.get('/attendance/my'),
  getAll: (params) => api.get('/attendance/all', { params }),
  getAnalytics: () => api.get('/attendance/analytics'),
};

export const employeeService = {
  getAll: () => api.get('/employees'),
  getStats: () => api.get('/employees/stats'),
  update: (id, data) => api.put(`/employees/${id}`, data),
  delete: (id) => api.delete(`/employees/${id}`),
};

export const leaveService = {
  apply: (data) => api.post('/leaves', data),
  getMy: () => api.get('/leaves/my'),
  getAll: () => api.get('/leaves/all'),
  updateStatus: (id, status) => api.put(`/leaves/${id}`, { status }),
};

export const shiftService = {
  getAll: () => api.get('/shifts'),
  create: (data) => api.post('/shifts', data),
  assign: (data) => api.post('/shifts/assign', data)
};

export const payrollService = {
  generate: (data) => api.post('/payroll/generate', data),
  getMy: () => api.get('/payroll/my')
};

export const productivityService = {
  get: (userId) => api.get(`/productivity/${userId}`)
};

export default api;
