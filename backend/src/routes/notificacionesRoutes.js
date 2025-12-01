import express from 'express';
import { 
  obtenerNotificaciones,
  marcarComoLeida,
  marcarTodasLeidas,
  verificarInventario
} from '../controllers/notificacionesController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authenticateToken);

// Obtener notificaciones no leídas
router.get('/', obtenerNotificaciones);

// Marcar notificación como leída
router.put('/:id/leer', marcarComoLeida);

// Marcar todas como leídas
router.put('/leer-todas', marcarTodasLeidas);

// ✅ Verificar inventario manualmente (POST)
router.post('/verificar-inventario', verificarInventario);

export default router;