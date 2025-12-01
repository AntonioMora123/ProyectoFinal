import api from './axiosConfig';

export const proveedoresAPI = {
  obtenerTodos: async () => {
    const response = await api.get('/api/proveedores');
    return response.data;
  },

  obtenerPorId: async (id) => {
    const response = await api.get(`/api/proveedores/${id}`);
    return response.data;
  },

  crear: async (proveedor) => {
    const response = await api.post('/api/proveedores', proveedor);
    return response.data;
  },

  actualizar: async (id, proveedor) => {
    const response = await api.put(`/api/proveedores/${id}`, proveedor);
    return response.data;
  },

  eliminar: async (id) => {
    const response = await api.delete(`/api/proveedores/${id}`);
    return response.data;
  }
};