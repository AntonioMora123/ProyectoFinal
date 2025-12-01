import api from './axiosConfig';

export const empleadosAPI = {
  obtenerTodos: async () => {
    const response = await api.get('/api/empleados');
    return response.data;
  },

  obtenerPorId: async (id) => {
    const response = await api.get(`/api/empleados/${id}`);
    return response.data;
  },

  crear: async (empleado) => {
    const response = await api.post('/api/empleados', empleado);
    return response.data;
  },

  actualizar: async (id, empleado) => {
    const response = await api.put(`/api/empleados/${id}`, empleado);
    return response.data;
  },

  eliminar: async (id) => {
    const response = await api.delete(`/api/empleados/${id}`);
    return response.data;
  }
};