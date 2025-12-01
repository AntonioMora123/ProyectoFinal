// models/Ingrediente.model.js
export default class Ingrediente {
  constructor({
    idIngrediente,
    nombre,
    unidad,
    stock,
    minimo,
    activo = true,
    creado_en = null
  }) {
    this.id = idIngrediente;
    this.nombre = nombre;
    this.unidad = unidad; // ej: "kg", "g", "pieza"
    this.stock = stock;
    this.minimo = minimo;
    this.activo = activo;
    this.creado_en = creado_en;
  }
}
