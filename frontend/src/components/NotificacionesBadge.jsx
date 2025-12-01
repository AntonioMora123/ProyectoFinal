import { useState, useEffect } from 'react';
import notificacionesAPI from '../api/notificaciones';
import '../styles/notificaciones.css';

const NotificacionesBadge = () => {
  const [notificaciones, setNotificaciones] = useState([]);
  const [mostrarMenu, setMostrarMenu] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    cargarNotificaciones();
    // Recargar cada 30 segundos (más frecuente)
    const interval = setInterval(cargarNotificaciones, 30000);
    return () => clearInterval(interval);
  }, []);

  const cargarNotificaciones = async () => {
    try {
      console.log('🔔 Cargando notificaciones...');
      const response = await notificacionesAPI.obtenerNotificaciones();
      console.log('📬 Respuesta:', response);
      
      if (response.success) {
        console.log('✅ Notificaciones:', response.data);
        setNotificaciones(response.data || []);
      }
    } catch (error) {
      console.error('❌ Error al cargar notificaciones:', error);
    }
  };

  const marcarLeida = async (id) => {
    try {
      setLoading(true);
      console.log('✓ Marcando notificación como leída:', id);
      
      const response = await notificacionesAPI.marcarComoLeida(id);
      console.log('✅ Respuesta marcar leída:', response);
      
      // Recargar inmediatamente
      await cargarNotificaciones();
    } catch (error) {
      console.error('❌ Error al marcar notificación:', error);
    } finally {
      setLoading(false);
    }
  };

  const marcarTodasLeidas = async () => {
    try {
      setLoading(true);
      console.log('✓ Marcando todas como leídas...');
      
      const response = await notificacionesAPI.marcarTodasLeidas();
      console.log('✅ Respuesta marcar todas:', response);
      
      // Recargar inmediatamente
      await cargarNotificaciones();
    } catch (error) {
      console.error('❌ Error al marcar todas:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPrioridadClass = (prioridad) => {
    const clases = {
      'Urgente': 'prioridad-urgente',
      'Alta': 'prioridad-alta',
      'Media': 'prioridad-media',
      'Baja': 'prioridad-baja'
    };
    return clases[prioridad] || 'prioridad-media';
  };

  const cantidadNoLeidas = notificaciones.length;

  return (
    <div className="notificaciones-container">
      <button 
        className="notificaciones-badge"
        onClick={() => setMostrarMenu(!mostrarMenu)}
        title={`${cantidadNoLeidas} notificaciones pendientes`}
      >
        🔔
        {cantidadNoLeidas > 0 && (
          <span className="badge-contador">{cantidadNoLeidas}</span>
        )}
      </button>

      {mostrarMenu && (
        <div className="notificaciones-menu">
          <div className="notificaciones-header">
            <h3>Notificaciones ({cantidadNoLeidas})</h3>
            {cantidadNoLeidas > 0 && (
              <button 
                onClick={marcarTodasLeidas}
                disabled={loading}
                className="btn-marcar-todas"
              >
                {loading ? '...' : 'Marcar todas como leídas'}
              </button>
            )}
          </div>

          <div className="notificaciones-lista">
            {cantidadNoLeidas === 0 ? (
              <div className="sin-notificaciones">
                <p>✅ No hay notificaciones pendientes</p>
              </div>
            ) : (
              notificaciones.map((notif) => (
                <div 
                  key={notif.idNotificacion} 
                  className={`notificacion-item ${getPrioridadClass(notif.prioridad)}`}
                >
                  <div className="notif-contenido">
                    <h4>{notif.titulo}</h4>
                    <p>{notif.mensaje}</p>
                    <small className="notif-fecha">
                      {new Date(notif.created_at).toLocaleString('es-MX')}
                    </small>
                  </div>
                  <button 
                    onClick={() => marcarLeida(notif.idNotificacion)}
                    disabled={loading}
                    className="btn-marcar-leida"
                    title="Marcar como leída"
                  >
                    ✓
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificacionesBadge;