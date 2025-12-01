// controllers/proveedores.controller.js
import { pool } from '../config/db.js';

export const obtenerProveedores = async (req, res) => {
  try {
    const [result] = await pool.query('CALL obtener_proveedores(0)');
    const proveedores = result[0];

    res.json({ 
      success: true, 
      data: proveedores 
    });

  } catch (error) {
    console.error('Error al obtener proveedores:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error al obtener proveedores' 
    });
  }
};

export const obtenerProveedorPorId = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query(
      'SELECT * FROM proveedores WHERE idProveedor = ?',
      [id]
    );
    const proveedor = result[0];

    if (!proveedor) {
      return res.status(404).json({ 
        success: false, 
        message: 'Proveedor no encontrado' 
      });
    }

    res.json({ 
      success: true, 
      data: proveedor 
    });

  } catch (error) {
    console.error('Error al obtener proveedor:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error al obtener proveedor' 
    });
  }
};

export const crearProveedor = async (req, res) => {
  try {
    const { nombre, telefono, correo, direccion } = req.body; // ✅ Cambié "email" a "correo"

    console.log('📦 Datos recibidos:', { nombre, telefono, correo, direccion });

    if (!nombre || nombre.trim() === '') {
      return res.status(400).json({ 
        success: false, 
        message: 'El nombre es obligatorio' 
      });
    }

    const [result] = await pool.query(
      'CALL agregar_proveedor(?, ?, ?, ?)',
      [nombre, direccion || null, correo || null, telefono || null]
    );

    console.log('✅ Proveedor creado:', result);

    res.json({ 
      success: true, 
      message: 'Proveedor creado exitosamente',
      data: result[0][0]
    });

  } catch (error) {
    console.error('❌ Error al crear proveedor:', error);
    res.status(500).json({ 
      success: false, 
      message: error.sqlMessage || 'Error al crear proveedor' 
    });
  }
};

export const actualizarProveedor = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, telefono, correo, direccion } = req.body; // ✅ Cambié "email" a "correo"

    console.log('📝 Actualizando proveedor:', { id, nombre, telefono, correo, direccion });

    if (!nombre || nombre.trim() === '') {
      return res.status(400).json({ 
        success: false, 
        message: 'El nombre es obligatorio' 
      });
    }

    await pool.query(
      'CALL editar_proveedor(?, ?, ?, ?, ?, ?)',
      [id, nombre, direccion || null, correo || null, telefono || null, 'Activo']
    );

    res.json({ 
      success: true, 
      message: 'Proveedor actualizado exitosamente' 
    });

  } catch (error) {
    console.error('❌ Error al actualizar proveedor:', error);
    res.status(500).json({ 
      success: false, 
      message: error.sqlMessage || 'Error al actualizar proveedor' 
    });
  }
};

export const eliminarProveedor = async (req, res) => {
  try {
    const { id } = req.params;

    console.log('🗑️ Eliminando proveedor:', id);

    await pool.query('CALL eliminar_proveedor(?)', [id]);

    res.json({ 
      success: true, 
      message: 'Proveedor eliminado exitosamente' 
    });

  } catch (error) {
    console.error('❌ Error al eliminar proveedor:', error);
    res.status(500).json({ 
      success: false, 
      message: error.sqlMessage || 'Error al eliminar proveedor' 
    });
  }
};
