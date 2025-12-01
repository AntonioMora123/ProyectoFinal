import { z } from "zod";

export const loginSchema = z.object({
  correo: z.string().email("Correo inválido"),
  password: z.string().min(6, "La contraseña debe tener mínimo 6 caracteres"),
});

export const registerSchema = z.object({
  nombre: z.string().min(2, "El nombre es demasiado corto"),
  apellido: z.string().optional(),
  correo: z.string().email("Correo inválido"),
  password: z.string().min(6, "La contraseña debe tener mínimo 6 caracteres"),
  telefono: z.string().optional(),
  puesto: z.string().optional(),
});