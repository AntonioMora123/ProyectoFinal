// validation/proveedor.schema.js
import { z } from "zod";

export const proveedorSchema = z.object({
  nombre: z.string().min(2, "El nombre es demasiado corto"),
  telefono: z.string().min(8, "El teléfono no es válido"),
  correo: z.string().email("Correo inválido"),
  direccion: z.string().min(5, "La dirección es demasiado corta"),
});

