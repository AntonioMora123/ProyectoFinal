// models/Venta.model.js
export default class Venta {
  constructor({
    idVenta,
    idEmpleado,
    total,
    fecha,
    productos = [] // { idProducto, cantidad }
  }) {
    this.id = idVenta;
    this.idEmpleado = idEmpleado;
    this.total = total;
    this.fecha = fecha;
    this.productos = productos;
  }
}
