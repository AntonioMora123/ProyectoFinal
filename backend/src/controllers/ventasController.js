import { pool } from '../config/db.js';

export const crearVenta = async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    const { idUsuario, metodoPago, subtotal, iva, ieps, total, productos } = req.body;

    console.log('📦 Procesando venta:', req.body);

    if (!productos || productos.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Debe incluir al menos un producto' 
      });
    }

    await connection.beginTransaction();

    // 1. Crear la venta
    const [resultVenta] = await connection.query(
      'CALL crear_venta(?, ?, ?, ?, ?, ?)',
      [idUsuario, metodoPago, subtotal, iva, ieps, total]
    );

    const idVenta = resultVenta[0][0].idVenta_creada;
    console.log('✅ Venta creada con ID:', idVenta);

    // 2. Agregar detalles y descontar inventario
    for (const producto of productos) {
      // Agregar detalle de venta
      await connection.query(
        'CALL agregar_detalle_venta(?, ?, ?, ?)',
        [idVenta, producto.idReceta, producto.cantidad, producto.precio]
      );

      // Descontar ingredientes del inventario
      await connection.query(
        'CALL descontar_ingredientes_venta(?, ?)',
        [producto.idReceta, producto.cantidad]
      );

      console.log(`✅ Producto ${producto.idReceta} agregado y inventario descontado`);
    }

    await connection.commit();

    res.json({ 
      success: true, 
      message: 'Venta procesada exitosamente',
      data: { idVenta }
    });

  } catch (error) {
    await connection.rollback();
    console.error('❌ Error al crear venta:', error);
    res.status(500).json({ 
      success: false, 
      message: error.sqlMessage || 'Error al procesar la venta' 
    });
  } finally {
    connection.release();
  }
};

export const obtenerVentas = async (req, res) => {
  try {
    const [ventas] = await pool.query('CALL obtener_ventas()');
    res.json({ 
      success: true, 
      data: ventas[0] 
    });
  } catch (error) {
    console.error('❌ Error al obtener ventas:', error);
    res.status(500).json({ 
      success: false, 
      message: error.sqlMessage || 'Error al obtener ventas' 
    });
  }
};

export const obtenerVentaPorId = async (req, res) => {
  try {
    const { id } = req.params;
    const [venta] = await pool.query('CALL obtener_venta_por_id(?)', [id]);
    
    if (venta[0].length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Venta no encontrada' 
      });
    }

    res.json({ 
      success: true, 
      data: venta[0][0] 
    });
  } catch (error) {
    console.error('❌ Error al obtener venta:', error);
    res.status(500).json({ 
      success: false, 
      message: error.sqlMessage || 'Error al obtener venta' 
    });
  }
};

export const obtenerVentasDelDia = async (req, res) => {
  try {
    console.log('📋 Obteniendo ventas del día...');
    
    const [ventas] = await pool.query('CALL obtener_ventas_del_dia()');
    
    console.log('✅ Ventas del día:', ventas[0]);
    
    res.json({ 
      success: true, 
      data: ventas[0] 
    });
  } catch (error) {
    console.error('❌ Error al obtener ventas del día:', error);
    console.error('Error SQL:', error.sqlMessage);
    
    res.status(500).json({ 
      success: false, 
      message: error.sqlMessage || 'Error al obtener ventas del día',
      error: error.message
    });
  }
};

export const obtenerEstadisticasGenerales = async (req, res) => {
  try {
    console.log('📊 Obteniendo estadísticas generales...');
    
    const [result] = await pool.query('CALL obtener_estadisticas_generales()');
    
    console.log('✅ Resultado del SP:', result);
    
    // El resultado viene en result[0][0]
    const estadisticas = result[0][0];
    
    console.log('📈 Estadísticas:', estadisticas);
    
    res.json({ 
      success: true, 
      data: estadisticas 
    });
  } catch (error) {
    console.error('❌ Error en obtenerEstadisticasGenerales:', error);
    console.error('Error SQL:', error.sqlMessage);
    console.error('Error code:', error.code);
    
    res.status(500).json({ 
      success: false, 
      message: error.sqlMessage || 'Error al obtener estadísticas generales',
      error: error.message 
    });
  }
};

export const obtenerEstadisticasEmpleado = async (req, res) => {
  try {
    const { idUsuario } = req.params;
    
    console.log('📊 Obteniendo estadísticas del empleado:', idUsuario);
    
    const [result] = await pool.query(
      'CALL obtener_estadisticas_empleado(?)',
      [idUsuario]
    );
    
    console.log('✅ Resultado del SP:', result);
    
    const estadisticas = result[0][0];
    
    console.log('📈 Estadísticas empleado:', estadisticas);
    
    res.json({ 
      success: true, 
      data: estadisticas 
    });
  } catch (error) {
    console.error('❌ Error en obtenerEstadisticasEmpleado:', error);
    console.error('Error SQL:', error.sqlMessage);
    
    res.status(500).json({ 
      success: false, 
      message: error.sqlMessage || 'Error al obtener estadísticas del empleado',
      error: error.message 
    });
  }
};