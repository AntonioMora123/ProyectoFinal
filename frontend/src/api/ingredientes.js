import api from './axiosConfig'; // ✅ Cambiar './axios' por './axiosConfig'

export const ingredientesAPI = {
  obtenerTodos: async () => {
    const response = await api.get('/api/ingredientes');
    return response.data;
  },

  obtenerPorId: async (id) => {
    const response = await api.get(`/api/ingredientes/${id}`);
    return response.data;
  },

  crear: async (ingrediente) => {
    const response = await api.post('/api/ingredientes', ingrediente);
    return response.data;
  },

  actualizar: async (id, ingrediente) => {
    const response = await api.put(`/api/ingredientes/${id}`, ingrediente);
    return response.data;
  },

  eliminar: async (id) => {
    const response = await api.delete(`/api/ingredientes/${id}`);
    return response.data;
  },

  obtenerProveedores: async () => {
    const response = await api.get('/api/ingredientes/proveedores');
    return response.data;
  }
};