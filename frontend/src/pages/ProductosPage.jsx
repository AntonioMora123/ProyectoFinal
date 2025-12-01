import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import productosAPI from '../api/productos';
import '../styles/productos.css';

const ProductosPage = () => {
  const { usuario } = useAuth();
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [detalleOpen, setDetalleOpen] = useState(false);
  const [productoSeleccionado, setProductoSeleccionado] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    precio: '',
    descripcion: '',
    imagen: null
  });
  const [imagenPreview, setImagenPreview] = useState(null);

  useEffect(() => {
    cargarProductos();
  }, []);

  const cargarProductos = async () => {
    try {
      const response = await productosAPI.obtenerTodos();
      if (response.success) {
        // ✅ AGREGAR ESTO: timestamp para evitar caché
        const productosConTimestamp = response.data.map(prod => ({
          ...prod,
          imagenURL: prod.imagenURL ? `${prod.imagenURL}?t=${Date.now()}` : null
        }));
        setProductos(productosConTimestamp); // ✅ Cambiar response.data por productosConTimestamp
      }
    } catch (error) {
      console.error('Error al cargar productos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImagenChange = (e) => {
    console.log('📸 Cambio de imagen detectado');
    const file = e.target.files[0];
    if (file) {
      console.log('📸 Archivo:', file.name);
      setFormData({ ...formData, imagen: file });
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagenPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('💾 Guardando producto:', formData);
    
    try {
      await productosAPI.actualizar(productoSeleccionado.idProducto, formData);
      alert('✅ Producto actualizado exitosamente');
      cerrarModal();
      
      // ✅ AGREGAR ESTO: esperar y recargar
      setTimeout(async () => {
        setLoading(true);
        await cargarProductos();
        setLoading(false);
      }, 500);
      
    } catch (error) {
      console.error('❌ Error:', error);
      alert('❌ ' + (error.response?.data?.message || 'Error al guardar'));
    }
  };

  const abrirModal = (producto) => {
    console.log('📝 Abriendo modal para:', producto.nombre);
    setProductoSeleccionado(producto);
    setFormData({
      nombre: producto.nombre,
      precio: producto.precio,
      descripcion: producto.descripcion || '',
      imagen: null
    });
    setImagenPreview(producto.imagenURL);
    setModalOpen(true);
  };

  const cerrarModal = () => {
    setModalOpen(false);
    setProductoSeleccionado(null);
    setImagenPreview(null);
  };

  const verDetalle = async (id) => {
    try {
      const response = await productosAPI.obtenerPorId(id);
      if (response.success) {
        setProductoSeleccionado(response.data);
        setDetalleOpen(true);
      }
    } catch (error) {
      alert('Error al cargar detalle');
    }
  };

  if (loading) return <div className="loading">Cargando productos...</div>;

  return (
    <div className="productos-container">
      <div className="productos-header">
        <h1>🍽️ Menú de Productos</h1>
        <p style={{ color: 'white', margin: 0 }}>
          Usuario: {usuario?.nombre} ({usuario?.rol})
        </p>
      </div>

      <div className="productos-grid">
        {productos.map((producto) => (
          <div key={producto.idProducto} className="producto-card">
            <div className="producto-imagen">
              {producto.imagenURL ? (
                <img src={producto.imagenURL} alt={producto.nombre} />
              ) : (
                <div className="sin-imagen">
                  <span>🍽️</span>
                  <p>Sin imagen</p>
                </div>
              )}
            </div>

            <div className="producto-info">
              <h3>{producto.nombre}</h3>
              <p className="producto-descripcion">
                {producto.descripcion || 'Delicioso platillo de nuestra casa'}
              </p>
              <div className="producto-footer">
                <span className="producto-precio">${producto.precio}</span>
                <div className="producto-acciones">
                  <button 
                    className="btn-info" 
                    onClick={() => verDetalle(producto.idProducto)}
                    title="Ver detalle"
                  >
                    👁️
                  </button>
                  {/* ✅ Ahora aparece SIEMPRE (sin validar rol) */}
                  <button 
                    className="btn-edit" 
                    onClick={() => abrirModal(producto)}
                    title="Agregar imagen"
                    style={{
                      background: '#FFD700',
                      color: '#8B0000',
                      fontWeight: 'bold',
                      fontSize: '18px'
                    }}
                  >
                    📸
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {productos.length === 0 && (
        <div className="empty-state">
          <p>No hay productos disponibles</p>
        </div>
      )}

      {/* Modal Editar */}
      {modalOpen && productoSeleccionado && (
        <div className="modal-overlay" onClick={cerrarModal}>
          <div 
            className="modal-content" 
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: '600px' }}
          >
            <h2 style={{ color: '#8B0000', marginBottom: '20px' }}>
              📸 Personalizar Producto
            </h2>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label style={{ fontWeight: 'bold', color: '#2C1810' }}>
                  Nombre del Producto
                </label>
                <input
                  type="text"
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  required
                  style={{ padding: '12px', fontSize: '16px' }}
                />
              </div>

              <div className="form-group">
                <label style={{ fontWeight: 'bold', color: '#2C1810' }}>
                  Precio
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.precio}
                  onChange={(e) => setFormData({ ...formData, precio: e.target.value })}
                  required
                  style={{ padding: '12px', fontSize: '16px' }}
                />
              </div>

              <div className="form-group">
                <label style={{ fontWeight: 'bold', color: '#2C1810' }}>
                  Descripción Atractiva
                </label>
                <textarea
                  value={formData.descripcion}
                  onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                  rows="3"
                  placeholder="Describe el producto de forma atractiva..."
                  style={{ padding: '12px', fontSize: '16px' }}
                />
              </div>

              <div className="form-group">
                <label style={{ 
                  fontSize: '20px', 
                  fontWeight: 'bold', 
                  color: '#8B0000',
                  display: 'block',
                  marginBottom: '15px'
                }}>
                  📸 SUBIR IMAGEN DEL PRODUCTO
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImagenChange}
                  style={{
                    display: 'block',
                    width: '100%',
                    padding: '20px',
                    border: '5px dashed #C41E3A',
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)',
                    cursor: 'pointer',
                    fontSize: '18px',
                    fontWeight: 'bold',
                    color: '#8B0000',
                    textAlign: 'center'
                  }}
                />
                {imagenPreview && (
                  <div style={{ 
                    marginTop: '25px', 
                    textAlign: 'center',
                    padding: '15px',
                    background: '#f8f9fa',
                    borderRadius: '10px',
                    border: '4px solid #C41E3A'
                  }}>
                    <p style={{ 
                      fontWeight: 'bold', 
                      color: '#8B0000', 
                      marginBottom: '15px' 
                    }}>
                      ✅ Vista Previa:
                    </p>
                    <img 
                      src={imagenPreview} 
                      alt="Preview" 
                      style={{ 
                        maxWidth: '100%', 
                        maxHeight: '350px', 
                        borderRadius: '10px',
                        boxShadow: '0 5px 20px rgba(0,0,0,0.2)'
                      }} 
                    />
                  </div>
                )}
              </div>

              <div className="modal-actions" style={{ marginTop: '30px' }}>
                <button 
                  type="button" 
                  className="btn-secondary" 
                  onClick={cerrarModal}
                  style={{ padding: '12px 24px', fontSize: '16px' }}
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="btn-primary"
                  style={{ padding: '12px 24px', fontSize: '16px' }}
                >
                  💾 Guardar Producto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Detalle */}
      {detalleOpen && productoSeleccionado && (
        <div className="modal-overlay" onClick={() => setDetalleOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Detalle del Producto</h2>
            {productoSeleccionado.imagenURL && (
              <img 
                src={productoSeleccionado.imagenURL} 
                alt="" 
                style={{ 
                  width: '100%', 
                  maxHeight: '350px', 
                  objectFit: 'contain', 
                  marginBottom: '20px', 
                  borderRadius: '10px' 
                }} 
              />
            )}
            <p><strong>Nombre:</strong> {productoSeleccionado.nombre}</p>
            <p><strong>Precio:</strong> ${productoSeleccionado.precio}</p>
            <p><strong>Descripción:</strong> {productoSeleccionado.descripcion}</p>
            <button 
              className="btn-secondary" 
              onClick={() => setDetalleOpen(false)}
              style={{ marginTop: '20px' }}
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductosPage;