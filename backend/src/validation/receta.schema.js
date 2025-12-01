// validation/receta.schema.js
import { z } from "zod";

export const recetaSchema = z.object({
  nombre: z.string().min(2, "El nombre es demasiado corto"),
  precio: z.number().positive("El precio debe ser mayor a 0"),
  activo: z.boolean().optional(),
});

// Para operaciones sobre ingredientes en la receta
export const ingredienteEnRecetaSchema = z.object({
  idIngrediente: z.number().int().positive(),
  idReceta: z.number().int().positive().optional(), // opcional si se pasa por params
  cantidad: z.number().positive("La cantidad debe ser mayor que 0"),
});
