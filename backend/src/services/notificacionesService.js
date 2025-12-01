import { pool } from '../config/db.js';
import cron from 'node-cron';

// Verificar inventario cada 30 minutos
export const iniciarVerificacionAutomatica = () => {
  console.log('🔔 Servicio de notificaciones iniciado');
  
  // Ejecutar inmediatamente al iniciar
  verificarInventarioAutomatico();
  
  // Programar verificación cada 30 minutos
  cron.schedule('*/30 * * * *', () => {
    console.log('🔍 Verificando inventario automáticamente...');
    verificarInventarioAutomatico();
  });
  
  // Limpiar notificaciones antiguas cada día a las 3 AM
  cron.schedule('0 3 * * *', async () => {
    try {
      console.log('🧹 Limpiando notificaciones antiguas...');
      await pool.query('CALL limpiar_notificaciones_antiguas()');
      console.log('✅ Limpieza completada');
    } catch (error) {
      console.error('❌ Error al limpiar notificaciones:', error);
    }
  });
};

const verificarInventarioAutomatico = async () => {
  try {
    await pool.query('CALL verificar_inventario_completo()');
    
    // Obtener cantidad de notificaciones nuevas
    const [resultado] = await pool.query(
      'SELECT COUNT(*) as total FROM notificaciones WHERE leido = 0'
    );
    
    const totalNoLeidas = resultado[0].total;
    
    if (totalNoLeidas > 0) {
      console.log(`📬 ${totalNoLeidas} notificaciones pendientes`);
    } else {
      console.log('✅ Inventario OK - Sin alertas');
    }
    
  } catch (error) {
    console.error('❌ Error en verificación automática:', error);
  }
};

export default {
  iniciarVerificacionAutomatica
};