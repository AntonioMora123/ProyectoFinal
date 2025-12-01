// validation/empleado.schema.js
import { z } from "zod";

export const empleadoSchema = z.object({
  nombre: z.string().min(2),
  apellido: z.string().min(2),
  telefono: z.string().min(8),
  rol: z.string(),
  correo: z.string().email(),
});
