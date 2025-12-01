// controllers/ingredientesController.js
import { pool } from '../config/db.js';

export const obtenerIngredientes = async (req, res) => {
  try {
    const [result] = await pool.query(`
      SELECT 
        i.idIngrediente,
        p.nombre,
        p.unidad_medida,
        p.stock,
        p.precio_unitario,
        p.fecha_caducidad,
        p.idProveedor,
        prov.nombre AS nombre_proveedor,
        i.activo
      FROM ingredientes i
      INNER JOIN productos_almacen p ON i.idProductoAlmacen = p.idProductoAlmacen
      LEFT JOIN proveedores prov ON p.idProveedor = prov.idProveedor
      WHERE i.activo = TRUE
      ORDER BY p.nombre ASC
    `);

    res.json({ 
      success: true, 
      data: result 
    });

  } catch (error) {
    console.error('Error al obtener ingredientes:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error al obtener ingredientes' 
    });
  }
};

export const obtenerIngredientePorId = async (req, res) => {
  try {
    const { id } = req.params;
    
    const [result] = await pool.query(`
      SELECT 
        i.idIngrediente,
        i.idProductoAlmacen,
        p.nombre,
        p.unidad_medida,
        p.stock,
        p.precio_unitario,
        p.fecha_caducidad,
        p.idProveedor,
        i.activo
      FROM ingredientes i
      INNER JOIN productos_almacen p ON i.idProductoAlmacen = p.idProductoAlmacen
      WHERE i.idIngrediente = ?
    `, [id]);

    if (result.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Ingrediente no encontrado' 
      });
    }

    res.json({ 
      success: true, 
      data: result[0] 
    });

  } catch (error) {
    console.error('Error al obtener ingrediente:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error al obtener ingrediente' 
    });
  }
};

export const crearIngrediente = async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    const { 
      nombre, 
      unidad_medida, 
      fecha_caducidad, 
      precio_unitario, 
      idProveedor,
      cantidad
    } = req.body;

    console.log('🥕 Datos recibidos:', req.body);
    console.log('👤 Usuario del token:', req.usuario);

    // Validaciones
    if (!nombre || nombre.trim() === '') {
      return res.status(400).json({ 
        success: false, 
        message: 'El nombre es obligatorio' 
      });
    }

    if (!cantidad || cantidad <= 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'La cantidad inicial es obligatoria y debe ser mayor a 0' 
      });
    }

    // Obtener idUsuario del token
    const idUsuario = req.usuario?.idUsuario;

    if (!idUsuario) {
      return res.status(400).json({ 
        success: false, 
        message: 'No se pudo identificar al usuario' 
      });
    }

    console.log('✅ ID Usuario a usar:', idUsuario);

    await connection.beginTransaction();

    // ✅ Llamar al procedimiento con 7 parámetros
    const [resultProducto] = await connection.query(
      'CALL agregar_producto_almacen(?, ?, ?, ?, ?, ?, ?)',
      [
        nombre,
        unidad_medida || 'kg',
        fecha_caducidad || null,
        precio_unitario || 0,
        idProveedor || null,
        cantidad,
        idUsuario
      ]
    );

    console.log('📦 Resultado procedimiento:', resultProducto);

    // El SP devuelve el ID en el primer resultado
    const idProductoAlmacen = resultProducto[0][0]?.idProductoAlmacen_creado;

    if (!idProductoAlmacen) {
      throw new Error('No se obtuvo el ID del producto creado');
    }

    console.log('✅ Producto creado con ID:', idProductoAlmacen);

    // Crear ingrediente
    await connection.query(
      'CALL agregar_ingrediente(?)',
      [idProductoAlmacen]
    );

    await connection.commit();

    console.log('✅ Ingrediente creado exitosamente');

    res.json({ 
      success: true, 
      message: 'Ingrediente creado exitosamente',
      data: { idProductoAlmacen }
    });

  } catch (error) {
    await connection.rollback();
    console.error('❌ Error al crear ingrediente:', error);
    
    // ✅ Capturar el error del SP si viene de MySQL
    const errorMessage = error.sqlMessage || error.message || 'Error al crear ingrediente';
    
    res.status(500).json({ 
      success: false, 
      message: errorMessage
    });
  } finally {
    connection.release();
  }
};

export const actualizarIngrediente = async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      nombre, 
      unidad_medida, 
      fecha_caducidad, 
      precio_unitario, 
      idProveedor 
    } = req.body;

    console.log('📝 Actualizando ingrediente:', { id, ...req.body });

    if (!nombre || nombre.trim() === '') {
      return res.status(400).json({ 
        success: false, 
        message: 'El nombre es obligatorio' 
      });
    }

    // Obtener idProductoAlmacen
    const [ingrediente] = await pool.query(
      'SELECT idProductoAlmacen FROM ingredientes WHERE idIngrediente = ?',
      [id]
    );

    if (ingrediente.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Ingrediente no encontrado' 
      });
    }

    const idProductoAlmacen = ingrediente[0].idProductoAlmacen;

    // Actualizar producto en almacén
    await pool.query(
      'CALL editar_producto_almacen(?, ?, ?, ?, ?, ?, ?)',
      [
        idProductoAlmacen,
        nombre,
        unidad_medida || 'kg',
        fecha_caducidad || null,
        precio_unitario || 0,
        idProveedor || null,
        'Activo'
      ]
    );

    res.json({ 
      success: true, 
      message: 'Ingrediente actualizado exitosamente' 
    });

  } catch (error) {
    console.error('❌ Error al actualizar ingrediente:', error);
    res.status(500).json({ 
      success: false, 
      message: error.sqlMessage || 'Error al actualizar ingrediente' 
    });
  }
};

export const eliminarIngrediente = async (req, res) => {
  try {
    const { id } = req.params;

    console.log('🗑️ Eliminando ingrediente ID:', id);

    if (!id || isNaN(id)) {
      return res.status(400).json({ 
        success: false, 
        message: 'ID de ingrediente inválido' 
      });
    }

    // Verificar si está en recetas
    const [enRecetas] = await pool.query(
      'SELECT COUNT(*) as total FROM recetas_ingredientes WHERE idIngrediente = ?',
      [id]
    );

    if (enRecetas[0].total > 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'No se puede eliminar. El ingrediente está siendo usado en recetas.' 
      });
    }

    await pool.query('CALL desactivar_ingrediente(?)', [id]);

    console.log('✅ Ingrediente eliminado');

    res.json({ 
      success: true, 
      message: 'Ingrediente eliminado exitosamente'
    });

  } catch (error) {
    console.error('❌ Error al eliminar ingrediente:', error);
    res.status(500).json({ 
      success: false, 
      message: error.sqlMessage || 'Error al eliminar ingrediente' 
    });
  }
};

export const obtenerProveedoresActivos = async (req, res) => {
  try {
    const [result] = await pool.query(`
      SELECT idProveedor, nombre 
      FROM proveedores 
      WHERE estatus = 'Activo'
      ORDER BY nombre ASC
    `);

    res.json({ 
      success: true, 
      data: result 
    });

  } catch (error) {
    console.error('Error al obtener proveedores:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error al obtener proveedores' 
    });
  }
};
