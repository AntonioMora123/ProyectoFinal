import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { pool } from "../config/db.js";

export const login = async (req, res) => {
  try {
    const { correo, password } = req.body;

    if (!correo || !password) {
      return res.json({
        success: false,
        message: "Correo y contraseña son requeridos",
      });
    }

    // Buscar usuario por correo
    const [usuarios] = await pool.query(
      `SELECT u.*, ur.idRol 
       FROM usuarios u 
       LEFT JOIN usuarios_roles ur ON u.idUsuario = ur.idUsuario 
       WHERE u.correo = ? AND u.activo = TRUE`,
      [correo]
    );

    if (usuarios.length === 0) {
      return res.json({
        success: false,
        message: "Correo o contraseña incorrectos",
      });
    }

    const usuario = usuarios[0];

    // Verificar contraseña
    const validPassword = await bcrypt.compare(password, usuario.password_hash);

    if (!validPassword) {
      return res.json({
        success: false,
        message: "Correo o contraseña incorrectos",
      });
    }

    // Generar token JWT
    const token = jwt.sign(
      {
        idUsuario: usuario.idUsuario,
        rol: usuario.idRol || 2,
        correo: usuario.correo,
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "24h" }
    );

    // Respuesta exitosa
    res.json({
      success: true,
      data: {
        token,
        usuario: {
          idUsuario: usuario.idUsuario,
          nombre: usuario.nombre,
          apellido: usuario.apellido,
          correo: usuario.correo,
          telefono: usuario.telefono,
          rol: usuario.idRol || 2,
        },
      },
    });
  } catch (error) {
    console.error("Error en login:", error);
    res.status(500).json({
      success: false,
      message: "Error al iniciar sesión",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

export const register = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const { nombre, apellido, correo, telefono, puesto, password } = req.body;

    // Validaciones
    if (!nombre || !correo || !password) {
      await connection.rollback();
      return res.json({
        success: false,
        message: "Nombre, correo y contraseña son obligatorios",
      });
    }

    if (password.length < 6) {
      await connection.rollback();
      return res.json({
        success: false,
        message: "La contraseña debe tener al menos 6 caracteres",
      });
    }

    // Verificar si el correo ya existe
    const [existingUser] = await connection.query(
      "SELECT idUsuario FROM usuarios WHERE correo = ?",
      [correo]
    );

    if (existingUser.length > 0) {
      await connection.rollback();
      return res.json({
        success: false,
        message: "Este correo ya está registrado",
      });
    }

    // Hashear contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insertar empleado usando el procedimiento almacenado
    await connection.query(
      `CALL agregar_empleado(?, ?, ?, ?, ?, NULL, NULL, NULL, NULL, NULL, ?, 0.00)`,
      [
        nombre,
        apellido || "",
        correo,
        telefono || null,
        hashedPassword,
        puesto || "Empleado",
      ]
    );

    // Obtener el usuario recién creado
    const [newUser] = await connection.query(
      `SELECT u.idUsuario, u.nombre, u.apellido, u.correo, u.telefono, ur.idRol
       FROM usuarios u
       LEFT JOIN usuarios_roles ur ON u.idUsuario = ur.idUsuario
       WHERE u.correo = ?`,
      [correo]
    );

    if (newUser.length === 0) {
      await connection.rollback();
      return res.json({
        success: false,
        message: "Error al crear el usuario",
      });
    }

    // Generar token JWT
    const token = jwt.sign(
      {
        idUsuario: newUser[0].idUsuario,
        rol: newUser[0].idRol || 2,
        correo: newUser[0].correo,
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "24h" }
    );

    await connection.commit();

    // Respuesta exitosa
    res.json({
      success: true,
      data: {
        token,
        usuario: {
          idUsuario: newUser[0].idUsuario,
          nombre: newUser[0].nombre,
          apellido: newUser[0].apellido,
          correo: newUser[0].correo,
          telefono: newUser[0].telefono,
          rol: newUser[0].idRol || 2,
        },
      },
    });
  } catch (error) {
    await connection.rollback();
    console.error("Error en registro:", error);
    res.status(500).json({
      success: false,
      message: "Error al registrar usuario",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  } finally {
    connection.release();
  }
};

export const verifyToken = async (req, res) => {
  try {
    // Si llegó aquí, el token es válido (validado por middleware)
    const [usuario] = await pool.query(
      `SELECT u.idUsuario, u.nombre, u.apellido, u.correo, u.telefono, ur.idRol
       FROM usuarios u
       LEFT JOIN usuarios_roles ur ON u.idUsuario = ur.idUsuario
       WHERE u.idUsuario = ? AND u.activo = TRUE`,
      [req.user.idUsuario]
    );

    if (usuario.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Usuario no encontrado",
      });
    }

    res.json({
      success: true,
      data: {
        usuario: {
          idUsuario: usuario[0].idUsuario,
          nombre: usuario[0].nombre,
          apellido: usuario[0].apellido,
          correo: usuario[0].correo,
          telefono: usuario[0].telefono,
          rol: usuario[0].idRol || 2,
        },
      },
    });
  } catch (error) {
    console.error("Error en verificación de token:", error);
    res.status(500).json({
      success: false,
      message: "Error al verificar token",
    });
  }
};