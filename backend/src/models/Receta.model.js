// models/Receta.model.js
export default class Receta {
  constructor({
    idReceta,
    nombre,
    precio,
    activo = true,
    creado_en = null,
    ingredientes = [], // { idIngrediente, idProductoAlmacen, cantidad }
  }) {
    this.id = idReceta;
    this.nombre = nombre;
    this.precio = precio;
    this.activo = activo;
    this.creado_en = creado_en;
    this.ingredientes = ingredientes;
  }
}
