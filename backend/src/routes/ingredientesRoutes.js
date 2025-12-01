// routes/ingredientes.routes.js
import express from 'express';
import {
  obtenerIngredientes,
  obtenerIngredientePorId,
  crearIngrediente,
  actualizarIngrediente,
  eliminarIngrediente,
  obtenerProveedoresActivos
} from '../controllers/ingredientesController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, obtenerIngredientes);
router.get('/proveedores', authenticateToken, obtenerProveedoresActivos);
router.get('/:id', authenticateToken, obtenerIngredientePorId);
router.post('/', authenticateToken, crearIngrediente);
router.put('/:id', authenticateToken, actualizarIngrediente);
router.delete('/:id', authenticateToken, eliminarIngrediente);

export default router;
