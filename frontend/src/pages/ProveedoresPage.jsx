import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { proveedoresAPI } from '../api/proveedores';
import '../styles/pages.css';

const ProveedoresPage = () => {
  const [proveedores, setProveedores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    direccion: '',
    correo: '',
    telefono: ''
  });
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    cargarProveedores();
  }, []);

  const cargarProveedores = async () => {
    try {
      const result = await proveedoresAPI.obtenerTodos();
      if (result.success) {
        setProveedores(result.data);
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error al cargar proveedores');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await proveedoresAPI.actualizar(editingId, formData);
        alert('Proveedor actualizado');
      } else {
        await proveedoresAPI.crear(formData);
        alert('Proveedor creado');
      }
      setShowModal(false);
      setEditingId(null);
      setFormData({ nombre: '', direccion: '', correo: '', telefono: '' });
      cargarProveedores();
    } catch (error) {
      console.error('Error:', error);
      alert('Error al guardar proveedor');
    }
  };

  const handleEdit = (proveedor) => {
    setEditingId(proveedor.idProveedor);
    setFormData({
      nombre: proveedor.nombre,
      direccion: proveedor.direccion || '',
      correo: proveedor.correo || '',
      telefono: proveedor.telefono || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
  // Confirmar eliminación
  if (!window.confirm('¿Estás seguro de que deseas eliminar este proveedor?')) {
    return;
  }

  try {
    console.log('🗑️ Eliminando proveedor ID:', id);
    
    const result = await proveedoresAPI.eliminar(id);
    
    console.log('✅ Resultado:', result);

    if (result.success) {
      alert('Proveedor eliminado exitosamente');
      
      // ✅ IMPORTANTE: Recargar la lista después de eliminar
      await cargarProveedores();
    } else {
      alert(result.message || 'Error al eliminar proveedor');
    }
  } catch (error) {
    console.error('❌ Error al eliminar proveedor:', error);
    alert(error.response?.data?.message || 'Error al eliminar proveedor');
  }
};

  return (
    <div className="page-container">
      <nav className="page-nav">
        <button onClick={() => navigate('/admin/dashboard')} className="btn-back">
          ← Volver
        </button>
        <h2>Gestión de Proveedores</h2>
        <button onClick={logout} className="btn-logout">Cerrar Sesión</button>
      </nav>

      <div className="page-content">
        <div className="page-header">
          <h1>Proveedores</h1>
          <button onClick={() => setShowModal(true)} className="btn-primary">
            + Nuevo Proveedor
          </button>
        </div>

        {loading ? (
          <div className="loading">Cargando...</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Teléfono</th>
                <th>Correo</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {proveedores.map(proveedor => (
                <tr key={proveedor.idProveedor}>
                  <td>{proveedor.idProveedor}</td>
                  <td>{proveedor.nombre}</td>
                  <td>{proveedor.telefono || 'N/A'}</td>
                  <td>{proveedor.correo || 'N/A'}</td>
                  <td>
                    <button onClick={() => handleEdit(proveedor)} className="btn-edit">
                      Editar
                    </button>
                    <button onClick={() => handleDelete(proveedor.idProveedor)} className="btn-delete">
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h2>{editingId ? 'Editar' : 'Nuevo'} Proveedor</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Nombre *</label>
                <input
                  type="text"
                  value={formData.nombre}
                  onChange={e => setFormData({...formData, nombre: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Teléfono</label>
                <input
                  type="tel"
                  value={formData.telefono}
                  onChange={e => setFormData({...formData, telefono: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Correo</label>
                <input
                  type="email"
                  value={formData.correo}
                  onChange={e => setFormData({...formData, correo: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Dirección</label>
                <textarea
                  value={formData.direccion}
                  onChange={e => setFormData({...formData, direccion: e.target.value})}
                  rows="3"
                />
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">
                  Cancelar
                </button>
                <button type="submit" className="btn-primary">
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProveedoresPage;