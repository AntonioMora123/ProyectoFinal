// routes/proveedores.routes.js
import express from 'express';
import { 
  obtenerProveedores, 
  obtenerProveedorPorId,
  crearProveedor, 
  actualizarProveedor, 
  eliminarProveedor 
} from '../controllers/proveedoresController.js';
import { authenticateToken, isAdmin } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, obtenerProveedores);
router.get('/:id', authenticateToken, obtenerProveedorPorId);
router.post('/', authenticateToken, isAdmin, crearProveedor);
router.put('/:id', authenticateToken, isAdmin, actualizarProveedor);
router.delete('/:id', authenticateToken, isAdmin, eliminarProveedor);

export default router;
