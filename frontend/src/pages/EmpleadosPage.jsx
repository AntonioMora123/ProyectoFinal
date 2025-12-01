import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { empleadosAPI } from '../api/empleados';
import '../styles/pages.css';

const EmpleadosPage = () => {
  const [empleados, setEmpleados] = useState([]);
  const [loading, setLoading] = useState(true);
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    cargarEmpleados();
  }, []);

  const cargarEmpleados = async () => {
    try {
      const result = await empleadosAPI.obtenerTodos();
      if (result.success) {
        setEmpleados(result.data);
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error al cargar empleados');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <nav className="page-nav">
        <button onClick={() => navigate('/admin/dashboard')} className="btn-back">
          ← Volver
        </button>
        <h2>Gestión de Empleados</h2>
        <button onClick={logout} className="btn-logout">Cerrar Sesión</button>
      </nav>

      <div className="page-content">
        <div className="page-header">
          <h1>Empleados</h1>
        </div>

        {loading ? (
          <div className="loading">Cargando...</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Correo</th>
                <th>Teléfono</th>
                <th>Puesto</th>
              </tr>
            </thead>
            <tbody>
              {empleados.map(empleado => (
                <tr key={empleado.idEmpleado}>
                  <td>{empleado.idEmpleado}</td>
                  <td>{empleado.nombre} {empleado.apellido}</td>
                  <td>{empleado.correo}</td>
                  <td>{empleado.telefono || 'N/A'}</td>
                  <td>{empleado.puesto || 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default EmpleadosPage;