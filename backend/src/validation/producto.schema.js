// validation/producto.schema.js
import { z } from "zod";

export const productoSchema = z.object({
  nombre: z.string().min(2, "El nombre es demasiado corto"),
  descripcion: z.string().min(5, "La descripción es demasiado corta"),
  precio: z.number().positive("El precio debe ser mayor a 0"),
  stock: z.number().int().nonnegative("El stock no puede ser negativo"),
  categoria: z.string().min(2, "La categoría no es válida"),
  proveedor_id: z.number().int().positive("El proveedor es obligatorio"),
});
