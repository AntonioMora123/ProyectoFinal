import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import recetasAPI from '../api/recetas';
import '../styles/crud.css';

const RecetasPage = () => {
  const { usuario } = useAuth();
  const isAdmin = usuario?.rol === 'admin' || usuario?.rol === 1;

  const [recetas, setRecetas] = useState([]);
  const [ingredientesDisponibles, setIngredientesDisponibles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [mostrarDetalleModal, setMostrarDetalleModal] = useState(false);
  const [recetaSeleccionada, setRecetaSeleccionada] = useState(null);
  const [modoEdicion, setModoEdicion] = useState(false);

  const [formData, setFormData] = useState({
    nombre: '',
    precio: '',
    ingredientes: []
  });

  const [ingredienteTemp, setIngredienteTemp] = useState({
    idIngrediente: '',
    cantidad: ''
  });

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      setLoading(true);
      const [recetasRes, ingredientesRes] = await Promise.all([
        recetasAPI.obtenerTodas(),
        recetasAPI.obtenerIngredientesDisponibles()
      ]);

      if (recetasRes.success) {
        setRecetas(recetasRes.data);
      }

      if (ingredientesRes.success) {
        setIngredientesDisponibles(ingredientesRes.data);
      }

      setLoading(false);
    } catch (error) {
      console.error('Error al cargar datos:', error);
      alert('Error al cargar los datos');
      setLoading(false);
    }
  };

  const handleAbrirModal = () => {
    setFormData({
      nombre: '',
      precio: '',
      ingredientes: []
    });
    setModoEdicion(false);
    setMostrarModal(true);
  };

  const handleEditarReceta = async (receta) => {
    try {
      const response = await recetasAPI.obtenerPorId(receta.idReceta);
      
      if (response.success) {
        setFormData({
          nombre: response.data.nombre,
          precio: response.data.precio,
          ingredientes: response.data.ingredientes.map(ing => ({
            idIngrediente: ing.idIngrediente,
            cantidad: ing.cantidad,
            nombre_ingrediente: ing.nombre_ingrediente
          }))
        });
        setRecetaSeleccionada(receta);
        setModoEdicion(true);
        setMostrarModal(true);
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error al cargar la receta');
    }
  };

  const handleVerDetalle = async (receta) => {
    try {
      const response = await recetasAPI.obtenerPorId(receta.idReceta);
      
      if (response.success) {
        setRecetaSeleccionada(response.data);
        setMostrarDetalleModal(true);
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error al cargar los detalles');
    }
  };

  const handleCerrarModal = () => {
    setMostrarModal(false);
    setMostrarDetalleModal(false);
    setRecetaSeleccionada(null);
    setModoEdicion(false);
    setFormData({
      nombre: '',
      precio: '',
      ingredientes: []
    });
    setIngredienteTemp({
      idIngrediente: '',
      cantidad: ''
    });
  };

  const handleAgregarIngrediente = () => {
    if (!ingredienteTemp.idIngrediente || !ingredienteTemp.cantidad || ingredienteTemp.cantidad <= 0) {
      alert('Seleccione un ingrediente y una cantidad válida');
      return;
    }

    const ingrediente = ingredientesDisponibles.find(
      ing => ing.idIngrediente === parseInt(ingredienteTemp.idIngrediente)
    );

    if (!ingrediente) {
      alert('Ingrediente no encontrado');
      return;
    }

    // Verificar si ya existe
    const yaExiste = formData.ingredientes.find(
      ing => ing.idIngrediente === parseInt(ingredienteTemp.idIngrediente)
    );

    if (yaExiste) {
      alert('Este ingrediente ya fue agregado');
      return;
    }

    setFormData({
      ...formData,
      ingredientes: [
        ...formData.ingredientes,
        {
          idIngrediente: parseInt(ingredienteTemp.idIngrediente),
          cantidad: parseFloat(ingredienteTemp.cantidad),
          nombre_ingrediente: ingrediente.nombre,
          unidad_medida: ingrediente.unidad_medida
        }
      ]
    });

    setIngredienteTemp({
      idIngrediente: '',
      cantidad: ''
    });
  };

  const handleEliminarIngrediente = (idIngrediente) => {
    setFormData({
      ...formData,
      ingredientes: formData.ingredientes.filter(
        ing => ing.idIngrediente !== idIngrediente
      )
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.nombre.trim()) {
      alert('El nombre es obligatorio');
      return;
    }

    if (!formData.precio || formData.precio <= 0) {
      alert('El precio debe ser mayor a 0');
      return;
    }

    if (formData.ingredientes.length === 0) {
      alert('Debe agregar al menos un ingrediente');
      return;
    }

    try {
      if (modoEdicion) {
        await recetasAPI.actualizar(recetaSeleccionada.idReceta, formData);
        alert('Receta actualizada exitosamente');
      } else {
        await recetasAPI.crear(formData);
        alert('Receta creada exitosamente');
      }

      handleCerrarModal();
      cargarDatos();
    } catch (error) {
      console.error('Error:', error);
      alert(error.response?.data?.message || 'Error al guardar la receta');
    }
  };

  const handleEliminar = async (id) => {
    if (!window.confirm('¿Está seguro de eliminar esta receta?')) {
      return;
    }

    try {
      await recetasAPI.eliminar(id);
      alert('Receta eliminada exitosamente');
      cargarDatos();
    } catch (error) {
      console.error('Error:', error);
      alert(error.response?.data?.message || 'Error al eliminar la receta');
    }
  };

  if (loading) {
    return <div className="loading">Cargando recetas...</div>;
  }

  return (
    <div className="crud-container">
      <div className="crud-header">
        <h1>📝 Gestión de Recetas</h1>
        {isAdmin && (
          <button onClick={handleAbrirModal} className="btn-primary">
            + Agregar Receta
          </button>
        )}
      </div>

      <div className="table-container">
        <table className="crud-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Precio</th>
              <th>Ingredientes</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {recetas.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center' }}>
                  No hay recetas registradas
                </td>
              </tr>
            ) : (
              recetas.map((receta) => (
                <tr key={receta.idReceta}>
                  <td>{receta.idReceta}</td>
                  <td>{receta.nombre}</td>
                  <td>${parseFloat(receta.precio).toFixed(2)}</td>
                  <td>{receta.total_ingredientes}</td>
                  <td>
                    <button
                      onClick={() => handleVerDetalle(receta)}
                      className="btn-info"
                      title="Ver detalle"
                    >
                      👁️
                    </button>
                    {isAdmin && (
                      <>
                        <button
                          onClick={() => handleEditarReceta(receta)}
                          className="btn-edit"
                          title="Editar"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => handleEliminar(receta.idReceta)}
                          className="btn-delete"
                          title="Eliminar"
                        >
                          🗑️
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal de Creación/Edición */}
      {mostrarModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '800px' }}>
            <h2>{modoEdicion ? 'Editar Receta' : 'Nueva Receta'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Nombre *</label>
                <input
                  type="text"
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Precio *</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.precio}
                  onChange={(e) => setFormData({ ...formData, precio: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Agregar Ingredientes</label>
                <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                  <select
                    value={ingredienteTemp.idIngrediente}
                    onChange={(e) => setIngredienteTemp({ ...ingredienteTemp, idIngrediente: e.target.value })}
                    style={{ flex: 2 }}
                  >
                    <option value="">Seleccionar ingrediente...</option>
                    {ingredientesDisponibles.map((ing) => (
                      <option key={ing.idIngrediente} value={ing.idIngrediente}>
                        {ing.nombre} (Stock: {ing.stock} {ing.unidad_medida})
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Cantidad"
                    value={ingredienteTemp.cantidad}
                    onChange={(e) => setIngredienteTemp({ ...ingredienteTemp, cantidad: e.target.value })}
                    style={{ flex: 1 }}
                  />
                  <button
                    type="button"
                    onClick={handleAgregarIngrediente}
                    className="btn-primary"
                  >
                    +
                  </button>
                </div>

                {/* Lista de ingredientes agregados */}
                <div className="ingredientes-lista">
                  {formData.ingredientes.map((ing) => (
                    <div key={ing.idIngrediente} className="ingrediente-item">
                      <span>
                        {ing.nombre_ingrediente}: {ing.cantidad} {ing.unidad_medida}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleEliminarIngrediente(ing.idIngrediente)}
                        className="btn-delete-small"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" onClick={handleCerrarModal} className="btn-secondary">
                  Cancelar
                </button>
                <button type="submit" className="btn-primary">
                  {modoEdicion ? 'Actualizar' : 'Crear'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Detalle */}
      {mostrarDetalleModal && recetaSeleccionada && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '600px' }}>
            <h2>Detalle de Receta</h2>
            <div className="receta-detalle">
              <div className="form-group">
                <label>Nombre:</label>
                <p>{recetaSeleccionada.nombre}</p>
              </div>

              <div className="form-group">
                <label>Precio:</label>
                <p>${parseFloat(recetaSeleccionada.precio).toFixed(2)}</p>
              </div>

              <div className="form-group">
                <label>Ingredientes:</label>
                <table className="crud-table">
                  <thead>
                    <tr>
                      <th>Ingrediente</th>
                      <th>Cantidad</th>
                      <th>Stock Disponible</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recetaSeleccionada.ingredientes.map((ing) => (
                      <tr key={ing.idIngrediente}>
                        <td>{ing.nombre_ingrediente}</td>
                        <td>
                          {ing.cantidad} {ing.unidad_medida}
                        </td>
                        <td
                          style={{
                            color: ing.stock < ing.cantidad ? 'red' : 'green'
                          }}
                        >
                          {ing.stock} {ing.unidad_medida}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="modal-actions">
              <button onClick={handleCerrarModal} className="btn-secondary">
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecetasPage;