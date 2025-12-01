import { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ventasAPI from '../api/ventas';
import { empleadosAPI } from '../api/empleados';
import { ingredientesAPI } from '../api/ingredientes';
import '../styles/dashboard.css';

// ✅ Importar el logo
import logoNikos from '../assets/logo-nikos.jpeg';

const AdminDashboard = () => {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();
  
  const [stats, setStats] = useState({
    ventasHoy: 0,
    totalVendidoHoy: 0,
    ordenesActivas: 0,
    empleadosActivos: 0,
    ingredientes: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
    // Recargar estadísticas cada 30 segundos
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchStats = async () => {
    console.log('🔄 Cargando estadísticas del administrador...');
    
    try {
      // ✅ Obtener estadísticas generales de ventas
      const estadisticasRes = await ventasAPI.obtenerEstadisticasGenerales();
      console.log('📊 Estadísticas generales:', estadisticasRes);
      
      const ventasHoy = estadisticasRes.data?.ventasHoy || 0;
      const totalVendidoHoy = parseFloat(estadisticasRes.data?.totalHoy || 0);

      // ✅ Obtener ventas del día para contar órdenes activas
      const ventasDelDiaRes = await ventasAPI.obtenerVentasDelDia();
      console.log('📋 Ventas del día:', ventasDelDiaRes);
      
      const ordenesActivas = ventasDelDiaRes.data?.length || 0;

      // ✅ Obtener empleados activos
      const empleadosRes = await empleadosAPI.obtenerTodos();
      console.log('👥 Empleados:', empleadosRes);
      
      const empleadosActivos = empleadosRes.data?.filter(e => e.activo === 1).length || 0;

      // ✅ Obtener ingredientes
      const ingredientesRes = await ingredientesAPI.obtenerTodos();
      console.log('🥕 Ingredientes:', ingredientesRes);
      
      const ingredientes = ingredientesRes.data?.length || 0;

      const newStats = {
        ventasHoy,
        totalVendidoHoy,
        ordenesActivas,
        empleadosActivos,
        ingredientes
      };

      console.log('✅ Estadísticas actualizadas:', newStats);
      setStats(newStats);
      setLoading(false);

    } catch (error) {
      console.error('❌ Error al obtener estadísticas:', error);
      console.error('Error completo:', error.response || error);
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { title: 'Proveedores', path: '/admin/proveedores', icon: '📦' },
    { title: 'Empleados', path: '/admin/empleados', icon: '👥' },
    { title: 'Productos', path: '/admin/productos', icon: '🍔' },
    { title: 'Ingredientes', path: '/admin/ingredientes', icon: '🍅' },
    { title: 'Recetas', path: '/admin/recetas', icon: '📝' },
    { title: 'Ventas', path: '/admin/ventas', icon: '💰' },
  ];

  return (
    <div className="dashboard-container">
      <nav className="dashboard-nav">
        <div className="nav-brand">
          <img src={logoNikos} alt="Niko's Burger Sport" className="logo-nikos" />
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
          <h1>Panel de Administración</h1>
          <p>Bienvenido, {usuario?.nombre}</p>
        </div>

        <div className="dashboard-grid">
          {menuItems.map((item, index) => (
            <div
              key={index}
              className="dashboard-card"
              onClick={() => navigate(item.path)}
            >
              <div className="card-icon">{item.icon}</div>
              <h3>{item.title}</h3>
              <p>Gestionar {item.title.toLowerCase()}</p>
            </div>
          ))}
        </div>

        {/* ✅ ESTADÍSTICAS REALES */}
        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-icon">💰</div>
            <h4>Total Ventas Hoy</h4>
            {loading ? (
              <p className="stat-value">...</p>
            ) : (
              <>
                <p className="stat-value">${stats.totalVendidoHoy.toFixed(2)}</p>
                <small className="stat-label">{stats.ventasHoy} órdenes</small>
              </>
            )}
          </div>

          <div className="stat-card">
            <div className="stat-icon">📋</div>
            <h4>Órdenes Activas</h4>
            {loading ? (
              <p className="stat-value">...</p>
            ) : (
              <>
                <p className="stat-value">{stats.ordenesActivas}</p>
                <small className="stat-label">del día de hoy</small>
              </>
            )}
          </div>

          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <h4>Empleados Activos</h4>
            {loading ? (
              <p className="stat-value">...</p>
            ) : (
              <>
                <p className="stat-value">{stats.empleadosActivos}</p>
                <small className="stat-label">trabajando</small>
              </>
            )}
          </div>

          <div className="stat-card">
            <div className="stat-icon">🍅</div>
            <h4>Ingredientes</h4>
            {loading ? (
              <p className="stat-value">...</p>
            ) : (
              <>
                <p className="stat-value">{stats.ingredientes}</p>
                <small className="stat-label">en inventario</small>
              </>
            )}
          </div>
        </div>

        {/* ✅ Información adicional */}
        {!loading && stats.ventasHoy > 0 && (
          <div className="stats-extra">
            <div className="extra-info">
              <span className="info-icon">📊</span>
              <div>
                <strong>Promedio por venta hoy:</strong>
                <p>${(stats.totalVendidoHoy / stats.ventasHoy).toFixed(2)}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
