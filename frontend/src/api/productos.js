import api from './axiosConfig';

export const productosAPI = {
  // Obtener todos los productos
  obtenerTodos: async () => {
    const response = await api.get('/api/productos');
    return response.data;
  },

  // Obtener un producto por ID
  obtenerPorId: async (id) => {
    const response = await api.get(`/api/productos/${id}`);
    return response.data;
  },

  // Crear producto con imagen
  crear: async (productoData) => {
    const formData = new FormData();
    formData.append('nombre', productoData.nombre);
    formData.append('precio', productoData.precio);
    if (productoData.descripcion) {
      formData.append('descripcion', productoData.descripcion);
    }
    if (productoData.imagen) {
      formData.append('imagen', productoData.imagen);
    }
    if (productoData.ingredientes) {
      formData.append('ingredientes', JSON.stringify(productoData.ingredientes));
    }

    const response = await api.post('/api/productos', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  // Actualizar producto
  actualizar: async (id, productoData) => {
    const formData = new FormData();
    formData.append('nombre', productoData.nombre);
    formData.append('precio', productoData.precio);
    if (productoData.descripcion) {
      formData.append('descripcion', productoData.descripcion);
    }
    if (productoData.imagen) {
      formData.append('imagen', productoData.imagen);
    }
    if (productoData.ingredientes) {
      formData.append('ingredientes', JSON.stringify(productoData.ingredientes));
    }

    const response = await api.put(`/api/productos/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  // Eliminar producto
  eliminar: async (id) => {
    const response = await api.delete(`/api/productos/${id}`);
    return response.data;
  },

  // Subir solo imagen
  subirImagen: async (id, imagen) => {
    const formData = new FormData();
    formData.append('imagen', imagen);

    const response = await api.post(`/api/productos/${id}/imagen`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  }
};

export default productosAPI;