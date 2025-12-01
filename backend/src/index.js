import express from 'express'; // ✅ Agregar este import
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import app from './app.js';
import { pool } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import proveedoresRoutes from './routes/proveedoresRoutes.js';
import empleadosRoutes from './routes/empleadosRoutes.js';
import productosRoutes from './routes/productosRoutes.js'; // ✅ Agregar
import ingredientesRoutes from './routes/ingredientesRoutes.js';
import recetasRoutes from './routes/recetasRoutes.js';
import ventasRoutes from './routes/ventasRoutes.js';
import notificacionesRoutes from './routes/notificacionesRoutes.js'; // ✅ Nueva ruta
import { iniciarVerificacionAutomatica } from './services/notificacionesService.js'; // ✅ Importar servicio de notificaciones

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());

// Middleware para logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Servir archivos estáticos (imágenes)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Rutas de prueba
app.get('/', (req, res) => {
  res.json({ message: 'API del Sistema de Restaurante funcionando correctamente' });
});

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ 
      status: 'OK', 
      database: 'Conectada',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ 
      status: 'ERROR', 
      database: 'Desconectada',
      error: error.message 
    });
  }
});

// ✅ REGISTRAR TODAS LAS RUTAS
app.use('/api/auth', authRoutes);
app.use('/api/proveedores', proveedoresRoutes);
app.use('/api/empleados', empleadosRoutes);
app.use('/api/productos', productosRoutes);
app.use('/api/ingredientes', ingredientesRoutes);
app.use('/api/recetas', recetasRoutes);
app.use('/api/ventas', ventasRoutes);
app.use('/api/notificaciones', notificacionesRoutes); // ✅ Nueva ruta

// Manejo de errores 404
app.use((req, res) => {
  res.status(404).json({ 
    success: false, 
    message: 'Ruta no encontrada' 
  });
});

// Manejo de errores generales
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Error interno del servidor'
  });
});

// Verificar conexión a la base de datos antes de iniciar el servidor
const startServer = async () => {
  try {
    console.log('Intentando conectar a la base de datos...');
    
    // Intentar conectar a la base de datos con reintentos
    let connected = false;
    let attempts = 0;
    const maxAttempts = 10;

    while (!connected && attempts < maxAttempts) {
      try {
        await pool.query('SELECT 1');
        connected = true;
        console.log('✅ Conexión exitosa a la base de datos');
      } catch (error) {
        attempts++;
        console.log(`⏳ Intento ${attempts}/${maxAttempts} - Esperando base de datos...`);
        await new Promise(resolve => setTimeout(resolve, 3000));
      }
    }

    if (!connected) {
      throw new Error('No se pudo conectar a la base de datos después de varios intentos');
    }

    // Iniciar servidor
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`✅ Servidor corriendo en puerto ${PORT}`);
      console.log(`📡 API disponible en http://localhost:${PORT}`);
      console.log(`🖼️ Imágenes en http://localhost:${PORT}/uploads/productos/`);
      console.log(`🌍 Entorno: ${process.env.NODE_ENV || 'development'}`);
      
      // ✅ Iniciar servicio de notificaciones automáticas
      iniciarVerificacionAutomatica();
    });

  } catch (error) {
    console.error('❌ Error al iniciar el servidor:', error.message);
    process.exit(1);
  }
};

startServer();