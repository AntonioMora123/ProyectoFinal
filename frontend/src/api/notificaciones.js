import api from './axiosConfig';

const notificacionesAPI = {
  // Obtener notificaciones no leídas
  obtenerNotificaciones: async () => {
    const response = await api.get('/api/notificaciones');
    return response.data;
  },

  // Marcar notificación como leída
  marcarComoLeida: async (id) => {
    const response = await api.put(`/api/notificaciones/${id}/leer`);
    return response.data;
  },

  // Marcar todas como leídas
  marcarTodasLeidas: async () => {
    const response = await api.put('/api/notificaciones/leer-todas');
    return response.data;
  },

  // Verificar inventario manualmente
  verificarInventario: async () => {
    const response = await api.post('/api/notificaciones/verificar-inventario');
    return response.data;
  }
};

export default notificacionesAPI;