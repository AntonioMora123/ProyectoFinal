import { useState, useEffect, useCallback } from "react";
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ventasAPI from '../api/ventas';
import '../styles/dashboard.css';

// ✅ Importar el logo
import logoNikos from '../assets/logo-nikos.jpeg';

const EmployeeDashboard = () => {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();
  
  const [stats, setStats] = useState({
    ventasHoy: 0,
    totalHoy: 0,
    totalVentas: 0,
    totalVendido: 0,
    promedioVenta: 0,
    ventaMaxima: 0
  });
  
  const [loading, setLoading] = useState(true);

  // ✅ Función para formatear moneda
  const formatCurrency = (amount) => {
    const num = Number(amount) || 0;
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN'
    }).format(num);
  };

  // ✅ useCallback para evitar el warning
  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      const response = await ventasAPI.obtenerEstadisticasEmpleado(usuario?.idUsuario);
      
      if (response.success) {
        setStats({
          ventasHoy: Number(response.data.ventasHoy) || 0,
          totalHoy: Number(response.data.totalHoy) || 0,
          totalVentas: Number(response.data.totalVentas) || 0,
          totalVendido: Number(response.data.totalVendido) || 0,
          promedioVenta: Number(response.data.promedioVenta) || 0,
          ventaMaxima: Number(response.data.ventaMaxima) || 0
        });
      }
    } catch (error) {
      console.error('❌ Error al obtener estadísticas:', error);
    } finally {
      setLoading(false);
    }
  }, [usuario?.idUsuario]);

  useEffect(() => {
    if (usuario?.rol === 1) {
      navigate('/admin/dashboard');
      return;
    }
    if (usuario?.idUsuario) {
      fetchStats();
    }
    // Recargar estadísticas cada 30 segundos
    const interval = setInterval(() => {
      if (usuario?.idUsuario) {
        fetchStats();
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [usuario, navigate, fetchStats]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // ✅ RUTAS CORRECTAS DEL EMPLEADO
  const menuItems = [
    { 
      title: 'Realizar Venta', 
      path: '/employee/ventas',  // ✅ Ruta correcta
      icon: '🛒',
      descripcion: 'Registrar nueva orden'
    },
    { 
      title: 'Ver Recetas', 
      path: '/employee/recetas',  // ✅ Ruta correcta (solo lectura)
      icon: '📖',
      descripcion: 'Consultar menú'
    },
    { 
      title: 'Ver Productos', 
      path: '/employee/productos',  // ✅ Ruta correcta (solo lectura)
      icon: '📦',
      descripcion: 'Consultar inventario'
    },
  ];

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Cargando datos...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <nav className="dashboard-nav">
        <div className="nav-brand">
          <img src={logoNikos} alt="Niko's Burger Sport" className="logo-nikos" />
          {/* ✅ AGREGAR ESTA LEYENDA */}
          <div className="brand-text">
            <h2 className="brand-title">Sistema de Gestión</h2>
            <p className="brand-subtitle">Niko's Burger Sport</p>
          </div>
        </div>
        
        <div className="nav-user">
          <span>👤 {usuario?.nombre} {usuario?.apellido}</span>
          <button onClick={handleLogout} className="btn-logout">
            Cerrar Sesión
          </button>
        </div>
      </nav>

      <div className="dashboard-content">
        <div className="dashboard-header">
          <h1>Panel de Empleado</h1>
          <p>Bienvenido, {usuario?.nombre}</p>
        </div>

        {/* ✅ GRID DE BOTONES (3 BOTONES) */}
        <div className="dashboard-grid">
          {menuItems.map((item, index) => (
            <div
              key={index}
              className="dashboard-card"
              onClick={() => navigate(item.path)}
            >
              <div className="card-icon">{item.icon}</div>
              <h3>{item.title}</h3>
              <p>{item.descripcion}</p>
            </div>
          ))}
        </div>

        {/* ✅ ESTADÍSTICAS (IGUAL QUE EL ADMIN) */}
        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-icon">💰</div>
            <h4>Ventas Hoy</h4>
            <p className="stat-value">{formatCurrency(stats.totalHoy)}</p>
            <small className="stat-label">{stats.ventasHoy} órdenes</small>
          </div>

          <div className="stat-card">
            <div className="stat-icon">📋</div>
            <h4>Total Ventas</h4>
            <p className="stat-value">{stats.totalVentas}</p>
            <small className="stat-label">Acumulado</small>
          </div>

          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <h4>Promedio Venta</h4>
            <p className="stat-value">{formatCurrency(stats.promedioVenta)}</p>
            <small className="stat-label">Por orden</small>
          </div>

          <div className="stat-card">
            <div className="stat-icon">🏆</div>
            <h4>Venta Máxima</h4>
            <p className="stat-value">{formatCurrency(stats.ventaMaxima)}</p>
            <small className="stat-label">Mejor venta</small>
          </div>
        </div>

        {/* ✅ Información adicional */}
        {stats.ventasHoy > 0 && (
          <div className="stats-extra">
            <div className="extra-info">
              <span className="info-icon">📊</span>
              <div>
                <strong>Promedio por venta hoy:</strong>
                <p>{formatCurrency(stats.totalHoy / stats.ventasHoy)}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeeDashboard;