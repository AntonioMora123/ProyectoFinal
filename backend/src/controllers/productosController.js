import { pool } from '../config/db.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const obtenerProductos = async (req, res) => {
  try {
    const [productos] = await pool.query(`
      SELECT 
        r.idReceta as idProducto,
        r.nombre,
        r.descripcion,
        r.precio,
        r.imagen,
        r.activo,
        COUNT(ri.idIngrediente) as total_ingredientes
      FROM recetas r
      LEFT JOIN recetas_ingredientes ri ON r.idReceta = ri.idReceta
      WHERE r.activo = TRUE
      GROUP BY r.idReceta, r.nombre, r.descripcion, r.precio, r.imagen, r.activo
      ORDER BY r.nombre ASC
    `);

    // Agregar URL completa de la imagen
    const productosConURL = productos.map(prod => ({
      ...prod,
      imagenURL: prod.imagen ? `${process.env.API_URL || 'http://localhost:5000'}/uploads/productos/${prod.imagen}` : null
    }));

    res.json({ 
      success: true, 
      data: productosConURL 
    });

  } catch (error) {
    console.error('❌ Error al obtener productos:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error al obtener productos' 
    });
  }
};

export const obtenerProductoPorId = async (req, res) => {
  try {
    const { id } = req.params;

    const [productos] = await pool.query(`
      SELECT 
        r.idReceta as idProducto,
        r.nombre,
        r.descripcion,
        r.precio,
        r.imagen,
        r.activo
      FROM recetas r
      WHERE r.idReceta = ?
    `, [id]);

    if (productos.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Producto no encontrado' 
      });
    }

    // Obtener ingredientes
    const [ingredientes] = await pool.query(`
      SELECT 
        ri.idIngrediente,
        ri.cantidad,
        p.nombre as nombre_ingrediente,
        p.unidad_medida
      FROM recetas_ingredientes ri
      INNER JOIN ingredientes i ON ri.idIngrediente = i.idIngrediente
      INNER JOIN productos_almacen p ON i.idProductoAlmacen = p.idProductoAlmacen
      WHERE ri.idReceta = ?
    `, [id]);

    const producto = {
      ...productos[0],
      imagenURL: productos[0].imagen ? `${process.env.API_URL || 'http://localhost:5000'}/uploads/productos/${productos[0].imagen}` : null,
      ingredientes
    };

    res.json({ 
      success: true, 
      data: producto 
    });

  } catch (error) {
    console.error('❌ Error al obtener producto:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error al obtener producto' 
    });
  }
};

export const crearProducto = async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    const { nombre, precio, descripcion, ingredientes } = req.body;
    const imagen = req.file ? req.file.filename : null;

    console.log('📝 Datos recibidos:', { nombre, precio, descripcion, imagen, ingredientes });

    if (!nombre || nombre.trim() === '') {
      return res.status(400).json({ 
        success: false, 
        message: 'El nombre es obligatorio' 
      });
    }

    if (!precio || precio <= 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'El precio debe ser mayor a 0' 
      });
    }

    await connection.beginTransaction();

    // Crear receta/producto
    const [resultReceta] = await connection.query(
      'CALL agregar_receta(?, ?, ?, ?)',
      [nombre, precio, descripcion || null, imagen]
    );

    const idProducto = resultReceta[0][0].idReceta_creada;

    console.log('✅ Producto creado con ID:', idProducto);

    // Agregar ingredientes si existen
    if (ingredientes && Array.isArray(ingredientes) && ingredientes.length > 0) {
      for (const ingrediente of ingredientes) {
        await connection.query(
          'CALL agregar_ingrediente_a_receta(?, ?, ?)',
          [idProducto, ingrediente.idIngrediente, ingrediente.cantidad]
        );
      }
    }

    await connection.commit();

    res.json({ 
      success: true, 
      message: 'Producto creado exitosamente',
      data: { idProducto, imagen }
    });

  } catch (error) {
    await connection.rollback();
    
    // Eliminar imagen si hubo error
    if (req.file) {
      const imagePath = path.join(__dirname, '../../uploads/productos', req.file.filename);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }
    
    console.error('❌ Error al crear producto:', error);
    res.status(500).json({ 
      success: false, 
      message: error.sqlMessage || 'Error al crear producto' 
    });
  } finally {
    connection.release();
  }
};

export const actualizarProducto = async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    const { id } = req.params;
    const { nombre, precio, descripcion } = req.body;
    const nuevaImagen = req.file ? req.file.filename : null;

    console.log('📝 Actualizando producto:', { id, nombre, precio, descripcion, nuevaImagen });
    console.log('📁 Archivo recibido:', req.file);

    await connection.beginTransaction();

    // Obtener imagen anterior
    const [productoAnterior] = await connection.query(
      'SELECT imagen FROM recetas WHERE idReceta = ?',
      [id]
    );

    console.log('🖼️ Imagen anterior:', productoAnterior[0]?.imagen);

    // Actualizar receta/producto
    await connection.query(
      'CALL editar_receta(?, ?, ?, ?, ?, ?)',
      [id, nombre, precio, descripcion || null, nuevaImagen || productoAnterior[0]?.imagen, 1]
    );

    // Si hay nueva imagen, eliminar la anterior
    if (nuevaImagen && productoAnterior[0]?.imagen) {
      const imagenAnteriorPath = path.join(__dirname, '../../uploads/productos', productoAnterior[0].imagen);
      if (fs.existsSync(imagenAnteriorPath)) {
        fs.unlinkSync(imagenAnteriorPath);
        console.log('🗑️ Imagen anterior eliminada');
      }
    }

    await connection.commit();

    console.log('✅ Producto actualizado exitosamente');

    res.json({ 
      success: true, 
      message: 'Producto actualizado exitosamente',
      imagen: nuevaImagen || productoAnterior[0]?.imagen
    });

  } catch (error) {
    await connection.rollback();
    
    if (req.file) {
      const imagePath = path.join(__dirname, '../../uploads/productos', req.file.filename);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    console.error('❌ Error al actualizar producto:', error);
    res.status(500).json({ 
      success: false, 
      message: error.sqlMessage || 'Error al actualizar producto' 
    });
  } finally {
    connection.release();
  }
};

export const eliminarProducto = async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar si tiene ventas
    const [ventas] = await pool.query(
      'SELECT COUNT(*) as total FROM detalle_venta WHERE idReceta = ?',
      [id]
    );

    if (ventas[0].total > 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'No se puede eliminar. El producto tiene ventas registradas.' 
      });
    }

    // Obtener imagen para eliminarla
    const [producto] = await pool.query(
      'SELECT imagen FROM recetas WHERE idReceta = ?',
      [id]
    );

    await pool.query('CALL desactivar_receta(?)', [id]);

    // Eliminar imagen física
    if (producto[0]?.imagen) {
      const imagePath = path.join(__dirname, '../../uploads/productos', producto[0].imagen);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    res.json({ 
      success: true, 
      message: 'Producto eliminado exitosamente'
    });

  } catch (error) {
    console.error('❌ Error al eliminar producto:', error);
    res.status(500).json({ 
      success: false, 
      message: error.sqlMessage || 'Error al eliminar producto' 
    });
  }
};

export const subirImagenProducto = async (req, res) => {
  try {
    const { id } = req.params;

    if (!req.file) {
      return res.status(400).json({ 
        success: false, 
        message: 'No se subió ninguna imagen' 
      });
    }

    // Obtener imagen anterior
    const [productoAnterior] = await pool.query(
      'SELECT imagen FROM recetas WHERE idReceta = ?',
      [id]
    );

    // Actualizar imagen en BD
    await pool.query(
      'UPDATE recetas SET imagen = ? WHERE idReceta = ?',
      [req.file.filename, id]
    );

    // Eliminar imagen anterior
    if (productoAnterior[0]?.imagen) {
      const imagenAnteriorPath = path.join(__dirname, '../../uploads/productos', productoAnterior[0].imagen);
      if (fs.existsSync(imagenAnteriorPath)) {
        fs.unlinkSync(imagenAnteriorPath);
      }
    }

    res.json({ 
      success: true, 
      message: 'Imagen actualizada exitosamente',
      imagen: req.file.filename,
      imagenURL: `${process.env.API_URL || 'http://localhost:5000'}/uploads/productos/${req.file.filename}`
    });

  } catch (error) {
    // Eliminar imagen si hubo error
    if (req.file) {
      const imagePath = path.join(__dirname, '../../uploads/productos', req.file.filename);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    console.error('❌ Error al subir imagen:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error al subir imagen' 
    });
  }
};