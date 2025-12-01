import api from './axiosConfig';

export const recetasAPI = {
  // Obtener todas las recetas
  obtenerTodas: async () => {
    const response = await api.get('/api/recetas');
    return response.data;
  },

  // Obtener una receta por ID con sus ingredientes
  obtenerPorId: async (id) => {
    const response = await api.get(`/api/recetas/${id}`);
    return response.data;
  },

  // Crear receta
  crear: async (recetaData) => {
    const response = await api.post('/api/recetas', recetaData);
    return response.data;
  },

  // Actualizar receta
  actualizar: async (id, recetaData) => {
    const response = await api.put(`/api/recetas/${id}`, recetaData);
    return response.data;
  },

  // Eliminar (desactivar) receta
  eliminar: async (id) => {
    const response = await api.delete(`/api/recetas/${id}`);
    return response.data;
  },

  // Obtener ingredientes disponibles
  obtenerIngredientesDisponibles: async () => {
    const response = await api.get('/api/recetas/ingredientes/disponibles');
    return response.data;
  }
};

export default recetasAPI;