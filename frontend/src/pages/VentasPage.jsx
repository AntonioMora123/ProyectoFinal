import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ventasAPI from '../api/ventas';
import '../styles/ventas.css';

const VentasPage = () => {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();
  
  const [productos, setProductos] = useState([]);
  const [carrito, setCarrito] = useState([]);
  const [loading, setLoading] = useState(true);
  const [procesando, setProcesando] = useState(false);
  const [metodoPago, setMetodoPago] = useState('Efectivo');

  // Constantes de impuestos
  const IVA = 0.16;
  const IEPS = 0.08;

  useEffect(() => {
    cargarProductos();
  }, []);

  const cargarProductos = async () => {
    try {
      const response = await ventasAPI.obtenerProductosDisponibles();
      if (response.success) {
        // Solo productos con imagen (productos finales)
        const productosConImagen = response.data.filter(p => p.imagenURL);
        setProductos(productosConImagen);
      }
    } catch (error) {
      console.error('Error al cargar productos:', error);
      alert('Error al cargar productos');
    } finally {
      setLoading(false);
    }
  };

  const agregarAlCarrito = (producto) => {
    const existeEnCarrito = carrito.find(item => item.idProducto === producto.idProducto);
    
    if (existeEnCarrito) {
      setCarrito(carrito.map(item =>
        item.idProducto === producto.idProducto
          ? { ...item, cantidad: item.cantidad + 1 }
          : item
      ));
    } else {
      setCarrito([...carrito, {
        idProducto: producto.idProducto,
        nombre: producto.nombre,
        precio: parseFloat(producto.precio),
        cantidad: 1,
        imagenURL: producto.imagenURL
      }]);
    }
  };

  const quitarDelCarrito = (idProducto) => {
    setCarrito(carrito.filter(item => item.idProducto !== idProducto));
  };

  const cambiarCantidad = (idProducto, nuevaCantidad) => {
    if (nuevaCantidad <= 0) {
      quitarDelCarrito(idProducto);
      return;
    }
    
    setCarrito(carrito.map(item =>
      item.idProducto === idProducto
        ? { ...item, cantidad: nuevaCantidad }
        : item
    ));
  };

  const calcularSubtotal = () => {
    return carrito.reduce((total, item) => total + (item.precio * item.cantidad), 0);
  };

  const calcularIVA = () => {
    return calcularSubtotal() * IVA;
  };

  const calcularIEPS = () => {
    return calcularSubtotal() * IEPS;
  };

  const calcularTotal = () => {
    return calcularSubtotal() + calcularIVA() + calcularIEPS();
  };

  const procesarVenta = async () => {
    if (carrito.length === 0) {
      alert('⚠️ El carrito está vacío');
      return;
    }

    if (!window.confirm(`¿Confirmar venta por $${calcularTotal().toFixed(2)}?`)) {
      return;
    }

    setProcesando(true);

    try {
      const ventaData = {
        idUsuario: usuario.idUsuario,
        metodoPago: metodoPago,
        subtotal: calcularSubtotal(),
        iva: calcularIVA(),
        ieps: calcularIEPS(),
        total: calcularTotal(),
        productos: carrito.map(item => ({
          idReceta: item.idProducto,
          cantidad: item.cantidad,
          precio: item.precio
        }))
      };

      console.log('📦 Procesando venta:', ventaData);

      const response = await ventasAPI.crearVenta(ventaData);

      if (response.success) {
        alert('✅ Venta realizada exitosamente');
        setCarrito([]);
        setMetodoPago('Efectivo');
      }

    } catch (error) {
      console.error('❌ Error al procesar venta:', error);
      alert(error.response?.data?.message || 'Error al procesar la venta');
    } finally {
      setProcesando(false);
    }
  };

  const vaciarCarrito = () => {
    if (carrito.length > 0 && window.confirm('¿Vaciar el carrito?')) {
      setCarrito([]);
    }
  };

  if (loading) {
    return <div className="loading">Cargando productos...</div>;
  }

  return (
    <div className="ventas-container">
      {/* Header */}
      <nav className="ventas-nav">
        <button onClick={() => navigate(-1)} className="btn-back">
          ← Volver
        </button>
        <h2>🍽️ Punto de Venta</h2>
        <div className="nav-user">
          <span>👤 {usuario?.nombre}</span>
          <button onClick={logout} className="btn-logout">Cerrar Sesión</button>
        </div>
      </nav>

      <div className="ventas-content">
        {/* Panel de productos */}
        <div className="productos-panel">
          <h3>Productos Disponibles</h3>
          <div className="productos-grid-ventas">
            {productos.map((producto) => (
              <div
                key={producto.idProducto}
                className="producto-card-venta"
                onClick={() => agregarAlCarrito(producto)}
              >
                <div className="producto-imagen-venta">
                  <img src={producto.imagenURL} alt={producto.nombre} />
                </div>
                <div className="producto-info-venta">
                  <h4>{producto.nombre}</h4>
                  <p className="producto-precio-venta">${parseFloat(producto.precio).toFixed(2)}</p>
                  <button className="btn-agregar">+ Agregar</button>
                </div>
              </div>
            ))}
          </div>

          {productos.length === 0 && (
            <div className="empty-productos">
              <p>No hay productos disponibles para venta</p>
            </div>
          )}
        </div>

        {/* Panel de carrito */}
        <div className="carrito-panel">
          <div className="carrito-header">
            <h3>🛒 Orden Actual</h3>
            {carrito.length > 0 && (
              <button onClick={vaciarCarrito} className="btn-vaciar">
                🗑️ Vaciar
              </button>
            )}
          </div>

          <div className="carrito-items">
            {carrito.length === 0 ? (
              <div className="carrito-vacio">
                <p>🛒</p>
                <p>Carrito vacío</p>
                <small>Selecciona productos para agregar</small>
              </div>
            ) : (
              carrito.map((item) => (
                <div key={item.idProducto} className="carrito-item">
                  <img src={item.imagenURL} alt={item.nombre} className="item-imagen" />
                  <div className="item-info">
                    <h4>{item.nombre}</h4>
                    <p className="item-precio">${item.precio.toFixed(2)} c/u</p>
                  </div>
                  <div className="item-cantidad">
                    <button
                      onClick={() => cambiarCantidad(item.idProducto, item.cantidad - 1)}
                      className="btn-cantidad"
                    >
                      −
                    </button>
                    <span>{item.cantidad}</span>
                    <button
                      onClick={() => cambiarCantidad(item.idProducto, item.cantidad + 1)}
                      className="btn-cantidad"
                    >
                      +
                    </button>
                  </div>
                  <div className="item-subtotal">
                    ${(item.precio * item.cantidad).toFixed(2)}
                  </div>
                  <button
                    onClick={() => quitarDelCarrito(item.idProducto)}
                    className="btn-eliminar-item"
                  >
                    ×
                  </button>
                </div>
              ))
            )}
          </div>

          {carrito.length > 0 && (
            <>
              <div className="carrito-totales">
                <div className="total-row">
                  <span>Subtotal:</span>
                  <span>${calcularSubtotal().toFixed(2)}</span>
                </div>
                <div className="total-row">
                  <span>IVA (16%):</span>
                  <span>${calcularIVA().toFixed(2)}</span>
                </div>
                <div className="total-row">
                  <span>IEPS (8%):</span>
                  <span>${calcularIEPS().toFixed(2)}</span>
                </div>
                <div className="total-row total-final">
                  <span>TOTAL:</span>
                  <span>${calcularTotal().toFixed(2)}</span>
                </div>
              </div>

              <div className="metodo-pago">
                <label>Método de Pago:</label>
                <select
                  value={metodoPago}
                  onChange={(e) => setMetodoPago(e.target.value)}
                >
                  <option value="Efectivo">💵 Efectivo</option>
                  <option value="Tarjeta">💳 Tarjeta</option>
                  <option value="Transferencia">🏦 Transferencia</option>
                </select>
              </div>

              <button
                onClick={procesarVenta}
                className="btn-procesar-venta"
                disabled={procesando}
              >
                {procesando ? '⏳ Procesando...' : '✅ Procesar Venta'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default VentasPage;