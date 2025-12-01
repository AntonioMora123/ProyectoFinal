import bcrypt from 'bcrypt';
import { pool } from '../config/db.js';

export const obtenerEmpleados = async (req, res) => {
  try {
    const [result] = await pool.query(`
      SELECT 
        e.idEmpleado,
        u.idUsuario,
        u.nombre,
        u.apellido,
        u.correo,
        u.telefono,
        e.puesto,
        e.salario,
        e.activo
      FROM empleados e
      INNER JOIN usuarios u ON e.idUsuario = u.idUsuario
      WHERE e.activo = TRUE
    `);

    res.json({ 
      success: true, 
      data: result 
    });

  } catch (error) {
    console.error('Error al obtener empleados:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error al obtener empleados' 
    });
  }
};

export const obtenerEmpleadoPorId = async (req, res) => {
  try {
    const { id } = req.params;
    
    const [result] = await pool.query(`
      SELECT 
        e.idEmpleado,
        u.idUsuario,
        u.nombre,
        u.apellido,
        u.correo,
        u.telefono,
        u.fecha_nacimiento,
        e.domicilio,
        e.sexo,
        e.estado_civil,
        e.curp,
        e.puesto,
        e.salario,
        e.activo
      FROM empleados e
      INNER JOIN usuarios u ON e.idUsuario = u.idUsuario
      WHERE e.idEmpleado = ?
    `, [id]);

    if (result.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Empleado no encontrado' 
      });
    }

    res.json({ 
      success: true, 
      data: result[0] 
    });

  } catch (error) {
    console.error('Error al obtener empleado:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error al obtener empleado' 
    });
  }
};

export const crearEmpleado = async (req, res) => {
  try {
    const { 
      nombre, 
      apellido,
      correo, 
      telefono, 
      password,
      fecha_nacimiento,
      domicilio,
      sexo,
      estado_civil,
      curp,
      puesto, 
      salario 
    } = req.body;

    // Validaciones
    if (!nombre || !correo || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Nombre, correo y contraseña son obligatorios' 
      });
    }

    // Hash de la contraseña
    const password_hash = await bcrypt.hash(password, 10);

    // Llamar al procedimiento
    await pool.query(
      'CALL agregar_empleado(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        nombre,
        apellido || null,
        correo,
        telefono || null,
        password_hash,
        fecha_nacimiento || null,
        domicilio || null,
        sexo || null,
        estado_civil || null,
        curp || null,
        puesto || 'Empleado',
        salario || 0
      ]
    );

    res.json({ 
      success: true, 
      message: 'Empleado creado exitosamente' 
    });

  } catch (error) {
    console.error('Error al crear empleado:', error);
    
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ 
        success: false, 
        message: 'El correo ya está registrado' 
      });
    }

    res.status(500).json({ 
      success: false, 
      message: 'Error al crear empleado',
      error: error.message 
    });
  }
};

export const actualizarEmpleado = async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      nombre, 
      apellido,
      correo, 
      telefono,
      fecha_nacimiento,
      domicilio,
      sexo,
      estado_civil,
      curp,
      puesto, 
      salario,
      activo
    } = req.body;

    if (!nombre || !correo) {
      return res.status(400).json({ 
        success: false, 
        message: 'Nombre y correo son obligatorios' 
      });
    }

    // Obtener idUsuario del empleado
    const [empleado] = await pool.query(
      'SELECT idUsuario FROM empleados WHERE idEmpleado = ?',
      [id]
    );

    if (empleado.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Empleado no encontrado' 
      });
    }

    const idUsuario = empleado[0].idUsuario;

    await pool.query(
      'CALL editar_empleado(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        idUsuario,
        nombre,
        apellido || null,
        correo,
        telefono || null,
        fecha_nacimiento || null,
        domicilio || null,
        sexo || null,
        estado_civil || null,
        curp || null,
        puesto || 'Empleado',
        salario || 0,
        activo !== false ? 1 : 0
      ]
    );

    res.json({ 
      success: true, 
      message: 'Empleado actualizado exitosamente' 
    });

  } catch (error) {
    console.error('Error al actualizar empleado:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error al actualizar empleado' 
    });
  }
};

export const eliminarEmpleado = async (req, res) => {
  try {
    const { id } = req.params;

    // Obtener idUsuario
    const [empleado] = await pool.query(
      'SELECT idUsuario FROM empleados WHERE idEmpleado = ?',
      [id]
    );

    if (empleado.length === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Empleado no encontrado' 
      });
    }

    await pool.query('CALL desactivar_usuario(?)', [empleado[0].idUsuario]);

    res.json({ 
      success: true, 
      message: 'Empleado eliminado exitosamente' 
    });

  } catch (error) {
    console.error('Error al eliminar empleado:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error al eliminar empleado' 
    });
  }
};