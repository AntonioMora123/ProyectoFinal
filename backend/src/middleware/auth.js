import jwt from 'jsonwebtoken';

export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  console.log('🔍 Authorization header:', authHeader);
  console.log('🔑 Token extraído:', token ? token.substring(0, 20) + '...' : 'No hay token');

  if (!token) {
    return res.status(401).json({ 
      success: false, 
      message: 'Token no proporcionado' 
    });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'tu_secret_key', (err, user) => {
    if (err) {
      console.error('❌ Error al verificar token:', err.message);
      return res.status(403).json({ 
        success: false, 
        message: 'Token inválido o expirado' 
      });
    }
    
    console.log('✅ Token decodificado:', user);
    
    // ✅ Guardar en req.usuario (para mantener consistencia con el controlador)
    req.usuario = user;
    req.user = user; // También en req.user por compatibilidad
    
    next();
  });
};

export const isAdmin = (req, res, next) => {
  console.log('👤 Verificando rol admin:', req.user);
  
  if (req.user.rol !== 1) {
    return res.status(403).json({ 
      success: false, 
      message: 'Acceso denegado. Se requieren permisos de administrador' 
    });
  }
  next();
};