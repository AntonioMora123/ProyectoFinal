import api from './axiosConfig';

export const authAPI = {
  login: async (correo, password) => {
    const response = await api.post('/api/auth/login', { correo, password }); // ✅ Agregar /api
    return response.data;
  },

  register: async (userData) => {
    const response = await api.post('/api/auth/register', userData); // ✅ Agregar /api
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
  },

  getCurrentUser: () => {
    const usuario = localStorage.getItem('usuario');
    return usuario ? JSON.parse(usuario) : null;
  },

  getToken: () => {
    return localStorage.getItem('token');
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  }
};
