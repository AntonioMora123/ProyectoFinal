import { pool } from '../config/db.js';

export const obtenerRecetas = async (req, res) => {
  try {
    const [recetas] = await pool.query(`
      SELECT 
        r.idReceta,
        r.nombre,
        r.precio,
        r.activo,
        COUNT(ri.idIngrediente) as total_ingredientes
      FROM recetas r
      LEFT JOIN recetas_ingredientes ri ON r.idReceta = ri.idReceta
      WHERE r.activo = TRUE
      GROUP BY r.idReceta, r.nombre, r.precio, r.activo
      ORDER BY r.nombre ASC
    `);

    res.json({ 
      success: true, 
      data: recetas 
    });

  } catch (error) {
    console.error('❌ Error al obtener recetas:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error al obtener recetas' 
    });
  }
};

export const obtenerRecetaPorId = async (req, res) => {
  try {
    const { id } = req.params;

    // Obtener datos de la receta
    const [recetas] = await pool.query(`
      SELECT 
        r.idReceta,
        r.nombre,
        r.precio,
        r.activo
      FROM recetas r
      WHERE r.idReceta = ?
    `, [id]);

    if (recetas.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Receta no encontrada' 
      });
    }

    // Obtener ingredientes de la receta
    const [ingredientes] = await pool.query(`
      SELECT 
        ri.idIngrediente,
        ri.cantidad,
        p.nombre as nombre_ingrediente,
        p.unidad_medida,
        p.stock,
        p.precio_unitario
      FROM recetas_ingredientes ri
      INNER JOIN ingredientes i ON ri.idIngrediente = i.idIngrediente
      INNER JOIN productos_almacen p ON i.idProductoAlmacen = p.idProductoAlmacen
      WHERE ri.idReceta = ?
      ORDER BY p.nombre ASC
    `, [id]);

    const receta = {
      ...recetas[0],
      ingredientes
    };

    res.json({ 
      success: true, 
      data: receta 
    });

  } catch (error) {
    console.error('❌ Error al obtener receta:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error al obtener receta' 
    });
  }
};

export const crearReceta = async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    const { nombre, precio, ingredientes } = req.body;

    console.log('📝 Datos recibidos:', { nombre, precio, ingredientes });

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

    // ✅ AGREGAR NULL para descripción e imagen
    const [resultReceta] = await connection.query(
      'CALL agregar_receta(?, ?, ?, ?)',
      [nombre, precio, null, null] // ✅ Ahora son 4 parámetros
    );

    const idReceta = resultReceta[0][0].idReceta_creada;

    console.log('✅ Receta creada con ID:', idReceta);

    // Agregar ingredientes si existen
    if (ingredientes && Array.isArray(ingredientes) && ingredientes.length > 0) {
      for (const ingrediente of ingredientes) {
        await connection.query(
          'CALL agregar_ingrediente_a_receta(?, ?, ?)',
          [idReceta, ingrediente.idIngrediente, ingrediente.cantidad]
        );
      }
    }

    await connection.commit();

    res.json({ 
      success: true, 
      message: 'Receta creada exitosamente',
      data: { idReceta }
    });

  } catch (error) {
    await connection.rollback();
    console.error('❌ Error al crear receta:', error);
    res.status(500).json({ 
      success: false, 
      message: error.sqlMessage || 'Error al crear receta' 
    });
  } finally {
    connection.release();
  }
};

export const actualizarReceta = async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    const { id } = req.params;
    const { nombre, precio, ingredientes } = req.body;

    console.log('📝 Actualizando receta:', { id, nombre, precio });

    await connection.beginTransaction();

    // ✅ AGREGAR NULL para descripción e imagen, 1 para activo
    await connection.query(
      'CALL editar_receta(?, ?, ?, ?, ?, ?)',
      [id, nombre, precio, null, null, 1] // ✅ Ahora son 6 parámetros
    );

    // Actualizar ingredientes
    await connection.query('DELETE FROM recetas_ingredientes WHERE idReceta = ?', [id]);

    if (ingredientes && Array.isArray(ingredientes) && ingredientes.length > 0) {
      for (const ingrediente of ingredientes) {
        await connection.query(
          'CALL agregar_ingrediente_a_receta(?, ?, ?)',
          [id, ingrediente.idIngrediente, ingrediente.cantidad]
        );
      }
    }

    await connection.commit();

    res.json({ 
      success: true, 
      message: 'Receta actualizada exitosamente' 
    });

  } catch (error) {
    await connection.rollback();
    console.error('❌ Error al actualizar receta:', error);
    res.status(500).json({ 
      success: false, 
      message: error.sqlMessage || 'Error al actualizar receta' 
    });
  } finally {
    connection.release();
  }
};

export const eliminarReceta = async (req, res) => {
  try {
    const { id } = req.params;

    console.log('🗑️ Eliminando receta ID:', id);

    if (!id || isNaN(id)) {
      return res.status(400).json({ 
        success: false, 
        message: 'ID de receta inválido' 
      });
    }

    // Verificar si tiene ventas
    const [ventasConReceta] = await pool.query(
      'SELECT COUNT(*) as total FROM detalle_venta WHERE idReceta = ?',
      [id]
    );

    if (ventasConReceta[0].total > 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'No se puede eliminar. La receta tiene ventas registradas.' 
      });
    }

    await pool.query('CALL desactivar_receta(?)', [id]);

    console.log('✅ Receta eliminada');

    res.json({ 
      success: true, 
      message: 'Receta eliminada exitosamente'
    });

  } catch (error) {
    console.error('❌ Error al eliminar receta:', error);
    res.status(500).json({ 
      success: false, 
      message: error.sqlMessage || 'Error al eliminar receta' 
    });
  }
};

export const obtenerIngredientesDisponibles = async (req, res) => {
  try {
    const [ingredientes] = await pool.query(`
      SELECT 
        i.idIngrediente,
        p.nombre,
        p.unidad_medida,
        p.stock,
        p.precio_unitario
      FROM ingredientes i
      INNER JOIN productos_almacen p ON i.idProductoAlmacen = p.idProductoAlmacen
      WHERE i.activo = TRUE AND p.estado = 'Activo' AND p.stock > 0
      ORDER BY p.nombre ASC
    `);

    res.json({ 
      success: true, 
      data: ingredientes 
    });

  } catch (error) {
    console.error('❌ Error al obtener ingredientes:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error al obtener ingredientes disponibles' 
    });
  }
};