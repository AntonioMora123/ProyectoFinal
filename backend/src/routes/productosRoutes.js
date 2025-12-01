// routes/productos.routes.js
import express from 'express';
import {
  obtenerProductos,
  obtenerProductoPorId,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
  subirImagenProducto
} from '../controllers/productosController.js';
import { authenticateToken, isAdmin } from '../middleware/auth.js';
import { upload } from '../config/multer.js';

const router = express.Router();

// Rutas públicas (con autenticación)
router.get('/', authenticateToken, obtenerProductos);
router.get('/:id', authenticateToken, obtenerProductoPorId);

// Rutas solo para admin
router.post('/', authenticateToken, isAdmin, upload.single('imagen'), crearProducto);
router.put('/:id', authenticateToken, isAdmin, upload.single('imagen'), actualizarProducto);
router.delete('/:id', authenticateToken, isAdmin, eliminarProducto);

// Ruta para subir imagen independiente
router.post('/:id/imagen', authenticateToken, isAdmin, upload.single('imagen'), subirImagenProducto);

export default router;
