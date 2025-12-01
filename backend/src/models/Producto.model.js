// models/Producto.model.js

export default class Producto {
  constructor({
    idProductoAlmacen,
    nombre,
    precio_unitario,
    stock,
    idProveedor,
    fecha_caducidad,
  }) {
    this.id = idProductoAlmacen;
    this.nombre = nombre;
    this.descripcion = nombre; // no existe campo descripcion
    this.precio = precio_unitario;
    this.stock = stock;
    this.categoria = 'General'; // no existe campo categoria
    this.proveedor_id = idProveedor;
    this.creado_en = fecha_caducidad;
  }
}
