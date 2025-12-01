// models/Usuario.model.js

export default class Usuario {
  constructor({ idUsuario, nombre, apellido, correo, rol, created_at }) {
    this.id = idUsuario;
    this.nombre = nombre;
    this.apellido = apellido;
    this.correo = correo;
    this.rol = rol;
    this.creado_en = created_at;
  }
}
