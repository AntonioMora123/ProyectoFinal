// validation/ingrediente.schema.js
import { z } from "zod";

export const ingredienteSchema = z.object({
  nombre: z.string().min(2, "El nombre es demasiado corto"),
  unidad: z.string().min(1, "Debes especificar la unidad del ingrediente"),
  stock: z.number().min(0, "El stock no puede ser negativo"),
  minimo: z.number().min(0, "El mínimo no puede ser negativo"),
  activo: z.boolean().optional()
});
