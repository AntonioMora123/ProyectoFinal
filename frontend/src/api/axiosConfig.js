import axios from 'axios';

// IMPORTANTE: Usar localhost:5000 cuando corres fuera de Docker
// Usar http://backend:5000 cuando corres dentro de Docker
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

console.log('API_URL configurada:', API_URL); // Para debug

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 segundos de timeout
});

// Interceptor para agregar token a todas las peticiones
api.interceptors.request.use(
  (config) => {
    console.log('Haciendo petición a:', config.baseURL + config.url); // Para debug
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    console.error('Error en request interceptor:', error);
    return Promise.reject(error);
  }
);

// Interceptor para manejar errores de respuesta
api.interceptors.response.use(
  (response) => {
    console.log('Respuesta recibida:', response.status); // Para debug
    return response;
  },
  (error) => {
    console.error('Error en respuesta:', error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    } else if (error.request) {
      console.error('No hubo respuesta del servidor');
      console.error('Request:', error.request);
    } else {
      console.error('Error:', error.message);
    }
    
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
