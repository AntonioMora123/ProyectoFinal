// models/Empleado.model.js
export default class Empleado {
  constructor({ id, nombre, apellido, telefono, rol }) {
    this.id = id;
    this.nombre = nombre;
    this.apellido = apellido;
    this.telefono = telefono;
    this.rol = rol;
  }
}
