import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to include the JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token'); // Assuming token is stored in localStorage
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const registerUser = (userData) => api.post('/users/register', userData);
export const loginUser = (username, password) => {
  const form_data = new URLSearchParams();
  form_data.append('username', username);
  form_data.append('password', password);
  return api.post('/users/token', form_data, {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  });
};
export const getMe = () => api.get('/users/me');
export const updateUserProfile = (updateData) => api.put('/users/me', updateData); // New: Update user profile

export const getCurrentGoldPrice = () => api.get('/gold/current');
export const getHistoricalGoldPrices = (days = 7) => api.get(`/gold/historical?days=${days}`);

export const createAlert = (alertData) => api.post('/alerts/', alertData);
export const getMyAlerts = () => api.get('/alerts/');
export const getAlertById = (alertId) => api.get(`/alerts/${alertId}`);
export const updateAlert = (alertId, updateData) => api.put(`/alerts/${alertId}`, updateData);
export const deleteAlert = (alertId) => api.delete(`/alerts/${alertId}`);

export default api;
