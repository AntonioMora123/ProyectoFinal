// validation/venta.schema.js
import { z } from "zod";

export const productoEnVentaSchema = z.object({
  idProducto: z.number().int().positive(),
  cantidad: z.number().int().positive()
});

export const ventaSchema = z.object({
  idEmpleado: z.number().int().positive(),
  productos: z.array(productoEnVentaSchema).min(1, "Debe haber al menos un producto")
});
