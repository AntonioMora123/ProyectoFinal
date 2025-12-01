// routes/ventas.routes.js
import express from 'express';
import { 
  crearVenta, 
  obtenerVentas, 
  obtenerVentaPorId,
  obtenerVentasDelDia,
  obtenerEstadisticasEmpleado,
  obtenerEstadisticasGenerales
} from '../controllers/ventasController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authenticateToken);

// Crear nueva venta
router.post('/', crearVenta);

// Obtener todas las ventas
router.get('/', obtenerVentas);

// Obtener ventas del día
router.get('/hoy', obtenerVentasDelDia);

// Rutas de estadísticas
router.get('/estadisticas', obtenerEstadisticasGenerales);
router.get('/estadisticas/:idUsuario', obtenerEstadisticasEmpleado);

// Obtener venta por ID (debe ir al final)
router.get('/:id', obtenerVentaPorId);

export default router;
