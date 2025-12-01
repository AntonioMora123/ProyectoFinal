// models/Proveedor.model.js

export default class Proveedor {
  constructor({
    idProveedor,
    nombre,
    telefono,
    correo,
    direccion,
    fecha_registro,
  }) {
    this.id = idProveedor;
    this.nombre = nombre;
    this.telefono = telefono;
    this.correo = correo;
    this.direccion = direccion;
    this.creado_en = fecha_registro;
  }
}
