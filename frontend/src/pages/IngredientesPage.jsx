import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ingredientesAPI } from '../api/ingredientes';
import '../styles/pages.css';

const IngredientesPage = () => {
  const [ingredientes, setIngredientes] = useState([]);
  const [proveedores, setProveedores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    unidad_medida: 'kg',
    fecha_caducidad: '',
    precio_unitario: '',
    idProveedor: '',
    cantidad: ''
  });
  const { logout } = useAuth();
  const navigate = useNavigate();

  // ✅ useCallback para cargarIngredientes
  const cargarIngredientes = useCallback(async () => {
    try {
      const result = await ingredientesAPI.obtenerTodos();
      if (result.success) {
        setIngredientes(result.data);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error:', error);
      if (error.response?.status === 401) {
        logout();
        navigate('/login');
      }
      setLoading(false);
    }
  }, [logout, navigate]);

  // ✅ useCallback para cargarProveedores
  const cargarProveedores = useCallback(async () => {
    try {
      const result = await ingredientesAPI.obtenerProveedores();
      if (result.success) {
        setProveedores(result.data);
      }
    } catch (error) {
      console.error('Error al cargar proveedores:', error);
    }
  }, []);

  useEffect(() => {
    cargarIngredientes();
    cargarProveedores();
  }, [cargarIngredientes, cargarProveedores]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        const result = await ingredientesAPI.actualizar(editingId, formData);
        if (result.success) {
          alert('Ingrediente actualizado exitosamente');
        }
      } else {
        const result = await ingredientesAPI.crear(formData);
        if (result.success) {
          alert('Ingrediente creado exitosamente');
        }
      }

      setShowModal(false);
      setEditingId(null);
      setFormData({
        nombre: '',
        unidad_medida: 'kg',
        fecha_caducidad: '',
        precio_unitario: '',
        idProveedor: '',
        cantidad: ''
      });
      await cargarIngredientes();
    } catch (error) {
      console.error('Error:', error);
      alert(error.response?.data?.message || 'Error al guardar ingrediente');
    }
  };

  const handleEdit = (ingrediente) => {
    setEditingId(ingrediente.idIngrediente);
    setFormData({
      nombre: ingrediente.nombre,
      unidad_medida: ingrediente.unidad_medida || 'kg',
      fecha_caducidad: ingrediente.fecha_caducidad 
        ? new Date(ingrediente.fecha_caducidad).toISOString().split('T')[0] 
        : '',
      precio_unitario: ingrediente.precio_unitario || '',
      idProveedor: ingrediente.idProveedor || '',
      cantidad: ingrediente.stock || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar este ingrediente?')) {
      return;
    }

    try {
      const result = await ingredientesAPI.eliminar(id);
      if (result.success) {
        alert('Ingrediente eliminado exitosamente');
        await cargarIngredientes();
      }
    } catch (error) {
      console.error('Error:', error);
      alert(error.response?.data?.message || 'Error al eliminar ingrediente');
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="page-container">
      <nav className="page-nav">
        <h2>Gestión de Ingredientes</h2>
        <button onClick={() => navigate('/admin/dashboard')} className="btn-back">
          ← Volver al Dashboard
        </button>
      </nav>

      <div className="page-content">
        <div className="page-header">
          <h1>🥕 Ingredientes</h1>
          <button 
            onClick={() => {
              setEditingId(null);
              setFormData({
                nombre: '',
                unidad_medida: 'kg',
                fecha_caducidad: '',
                precio_unitario: '',
                idProveedor: '',
                cantidad: ''
              });
              setShowModal(true);
            }}
            className="btn-primary"
          >
            + Agregar Ingrediente
          </button>
        </div>

        {loading ? (
          <p>Cargando ingredientes...</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Unidad</th>
                <th>Stock</th>
                <th>Precio Unitario</th>
                <th>Proveedor</th>
                <th>Fecha Caducidad</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {ingredientes.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center' }}>
                    No hay ingredientes registrados
                  </td>
                </tr>
              ) : (
                ingredientes.map((ingrediente) => (
                  <tr key={ingrediente.idIngrediente}>
                    <td>{ingrediente.idIngrediente}</td>
                    <td>{ingrediente.nombre}</td>
                    <td>{ingrediente.unidad_medida}</td>
                    <td>{ingrediente.stock || 0}</td>
                    <td>${ingrediente.precio_unitario || 0}</td>
                    <td>{ingrediente.nombre_proveedor || 'N/A'}</td>
                    <td>
                      {ingrediente.fecha_caducidad 
                        ? new Date(ingrediente.fecha_caducidad).toLocaleDateString()
                        : 'N/A'}
                    </td>
                    <td>
                      <button 
                        onClick={() => handleEdit(ingrediente)}
                        className="btn-edit"
                      >
                        Editar
                      </button>
                      <button 
                        onClick={() => handleDelete(ingrediente.idIngrediente)}
                        className="btn-delete"
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>{editingId ? 'Editar Ingrediente' : 'Nuevo Ingrediente'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Nombre *</label>
                <input
                  type="text"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Unidad de Medida *</label>
                  <select
                    name="unidad_medida"
                    value={formData.unidad_medida}
                    onChange={handleChange}
                    required
                  >
                    <option value="kg">Kilogramo (kg)</option>
                    <option value="g">Gramo (g)</option>
                    <option value="L">Litro (L)</option>
                    <option value="mL">Mililitro (mL)</option>
                    <option value="pz">Pieza (pz)</option>
                    <option value="caja">Caja</option>
                  </select>
                </div>

                {!editingId && (
                  <div className="form-group">
                    <label>Cantidad Inicial *</label>
                    <input
                      type="number"
                      name="cantidad"
                      value={formData.cantidad}
                      onChange={handleChange}
                      step="0.01"
                      min="0"
                      required={!editingId}
                    />
                  </div>
                )}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Precio Unitario</label>
                  <input
                    type="number"
                    name="precio_unitario"
                    value={formData.precio_unitario}
                    onChange={handleChange}
                    step="0.01"
                    min="0"
                  />
                </div>

                <div className="form-group">
                  <label>Fecha de Caducidad</label>
                  <input
                    type="date"
                    name="fecha_caducidad"
                    value={formData.fecha_caducidad}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Proveedor</label>
                <select
                  name="idProveedor"
                  value={formData.idProveedor}
                  onChange={handleChange}
                >
                  <option value="">Seleccionar proveedor (opcional)</option>
                  {proveedores.map((prov) => (
                    <option key={prov.idProveedor} value={prov.idProveedor}>
                      {prov.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="modal-actions">
                <button type="submit" className="btn-primary">
                  {editingId ? 'Actualizar' : 'Crear'}
                </button>
                <button 
                  type="button" 
                  onClick={() => {
                    setShowModal(false);
                    setEditingId(null);
                  }}
                  className="btn-secondary"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default IngredientesPage;