import api from './axiosConfig';

const ventasAPI = {
  // Obtener productos disponibles para venta
  obtenerProductosDisponibles: async () => {
    const response = await api.get('/api/productos');
    return response.data;
  },

  // Crear nueva venta
  crearVenta: async (ventaData) => {
    const response = await api.post('/api/ventas', ventaData);
    return response.data;
  },

  // Obtener ventas del día
  obtenerVentasDelDia: async () => {
    const response = await api.get('/api/ventas/hoy');
    return response.data;
  },

  // Obtener todas las ventas
  obtenerTodas: async () => {
    const response = await api.get('/api/ventas');
    return response.data;
  },

  // Obtener venta por ID
  obtenerPorId: async (id) => {
    const response = await api.get(`/api/ventas/${id}`);
    return response.data;
  },

  // Obtener estadísticas generales (ADMIN)
  obtenerEstadisticasGenerales: async () => {
    const response = await api.get('/api/ventas/estadisticas');
    return response.data;
  },

  // Obtener estadísticas del empleado
  obtenerEstadisticasEmpleado: async (idUsuario) => {
    const response = await api.get(`/api/ventas/estadisticas/${idUsuario}`);
    return response.data;
  }
};

export default ventasAPI;