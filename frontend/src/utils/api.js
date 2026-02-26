import axios from 'axios';

// Create an Axios instance with the base URL
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  withCredentials: true,
  timeout: 10000, // 10-second timeout
});

// Add a request interceptor to include the JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log('API Request:', { url: config.url, method: config.method, data: config.data });
    return config;
  },
  (error) => {
    console.error('API Request Error:', { message: error.message, config: error.config });
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle token expiry and other errors
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', { url: response.config.url, status: response.status, data: response.data });
    return response;
  },
  (error) => {
    if (error.response) {
      console.error('API Response Error:', {
        status: error.response.status,
        data: error.response.data,
        url: error.response.config.url,
      });
      if (error.response.status === 401 && window.location.pathname !== '/login') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        const authError = new Error('Session expired. Please log in again.');
        authError.status = 401;
        authError.redirectToLogin = true;
        return Promise.reject(authError);
      }
    } else if (error.request) {
      console.error('API Network Error:', { message: error.message, request: error.request });
    } else {
      console.error('API Setup Error:', { message: error.message });
    }
    return Promise.reject(error);
  }
);

// API functions
export const login = (credentials) =>
  api.post('/api/auth/login', credentials, {
    validateStatus: (status) => status < 500,
  }).catch((error) => {
    if (error.response?.status === 401) throw error;
    throw new Error(error.response?.data?.message || 'Login failed due to server or network issue');
  });

export const register = ({ name, email, password, role, aadhaarNumber, sarpanchCode }) => {
  const data = { name, email, password, role };
  if (role === 'farmer' && aadhaarNumber) data.aadhaarNumber = aadhaarNumber;
  if (role === 'sarpanch' && sarpanchCode) data.sarpanchCode = sarpanchCode;
  return api.post('/api/auth/register', data, {
    validateStatus: (status) => status < 500,
  }).catch((error) => {
    const errorMsg = error.response?.data?.message || 'Registration failed due to server or network issue';
    console.error('Registration Error:', { message: errorMsg, status: error.response?.status });
    throw new Error(errorMsg);
  });
};

export const uploadDocument = (formData) =>
  api.post('/api/documents', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    validateStatus: (status) => status < 500,
  }).catch((error) => {
    throw new Error(error.response?.data?.message || 'Document upload failed due to server or network issue');
  });

export const getDocuments = (token) => {
  // Allow optional token override for specific calls
  const config = {
    validateStatus: (status) => status < 500,
  };
  if (token) config.headers = { Authorization: `Bearer ${token}` }; // Override interceptor if token provided
  return api.get('/api/documents', config).catch((error) => {
    const errorMsg = error.response?.data?.message || 'Failed to fetch documents due to server or network issue';
    console.error('Get Documents Error:', { message: errorMsg, status: error.response?.status });
    throw new Error(errorMsg);
  });
};

export const updateDocument = (docId, updatedData) =>
  api.patch(`/api/documents/${docId}`, updatedData, {
    validateStatus: (status) => status < 500,
  }).catch((error) => {
    throw new Error(error.response?.data?.message || 'Failed to update document due to server or network issue');
  });

export const deleteDocument = (docId) =>
  api.delete(`/api/documents/${docId}`, {
    validateStatus: (status) => status < 500,
  }).catch((error) => {
    throw new Error(error.response?.data?.message || 'Failed to delete document due to server or network issue');
  });

export default api;