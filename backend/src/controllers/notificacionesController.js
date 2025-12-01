import { pool } from '../config/db.js';

export const obtenerNotificaciones = async (req, res) => {
  try {
    console.log('🔔 Obteniendo notificaciones...');
    
    const [notificaciones] = await pool.query('CALL obtener_notificaciones_no_leidas()');
    
    res.json({ 
      success: true, 
      data: notificaciones[0] 
    });
  } catch (error) {
    console.error('❌ Error al obtener notificaciones:', error);
    res.status(500).json({ 
      success: false, 
      message: error.sqlMessage || 'Error al obtener notificaciones' 
    });
  }
};

export const marcarComoLeida = async (req, res) => {
  try {
    const { id } = req.params;
    
    console.log('✓ Marcando notificación como leída:', id);
    
    await pool.query('CALL marcar_notificacion_leida(?)', [id]);
    
    res.json({ 
      success: true, 
      message: 'Notificación marcada como leída' 
    });
  } catch (error) {
    console.error('❌ Error al marcar notificación:', error);
    res.status(500).json({ 
      success: false, 
      message: error.sqlMessage || 'Error al marcar notificación' 
    });
  }
};

export const marcarTodasLeidas = async (req, res) => {
  try {
    console.log('✓ Marcando todas las notificaciones como leídas');
    
    await pool.query('CALL marcar_todas_leidas()');
    
    res.json({ 
      success: true, 
      message: 'Todas las notificaciones marcadas como leídas' 
    });
  } catch (error) {
    console.error('❌ Error al marcar notificaciones:', error);
    res.status(500).json({ 
      success: false, 
      message: error.sqlMessage || 'Error al marcar notificaciones' 
    });
  }
};

export const verificarInventario = async (req, res) => {
  try {
    console.log('🔍 Verificando inventario manualmente...');
    
    await pool.query('CALL verificar_inventario_completo()');
    
    // Obtener notificaciones generadas
    const [notificaciones] = await pool.query('CALL obtener_notificaciones_no_leidas()');
    
    res.json({ 
      success: true, 
      message: 'Verificación de inventario completada',
      notificacionesGeneradas: notificaciones[0].length
    });
  } catch (error) {
    console.error('❌ Error al verificar inventario:', error);
    res.status(500).json({ 
      success: false, 
      message: error.sqlMessage || 'Error al verificar inventario' 
    });
  }
};