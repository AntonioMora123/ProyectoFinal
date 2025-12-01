// routes/recetas.routes.js
import express from 'express';
import {
  obtenerRecetas,
  obtenerRecetaPorId,
  crearReceta,
  actualizarReceta,
  eliminarReceta,
  obtenerIngredientesDisponibles
} from '../controllers/recetasController.js';
import { authenticateToken, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// Rutas públicas (con autenticación)
router.get('/', authenticateToken, obtenerRecetas);
router.get('/ingredientes/disponibles', authenticateToken, obtenerIngredientesDisponibles);
router.get('/:id', authenticateToken, obtenerRecetaPorId);

// Rutas solo para admin
router.post('/', authenticateToken, isAdmin, crearReceta);
router.put('/:id', authenticateToken, isAdmin, actualizarReceta);
router.delete('/:id', authenticateToken, isAdmin, eliminarReceta);

export default router;
