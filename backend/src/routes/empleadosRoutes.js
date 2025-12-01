// routes/auth.routes.js
import { Router } from "express";
import {
  login,
  register,
  verifyToken,
} from "../controllers/authController.js";
import {
  obtenerEmpleados,
  obtenerEmpleadoPorId,
  crearEmpleado,
  actualizarEmpleado,
  eliminarEmpleado,
} from "../controllers/empleadosController.js";
import { authenticateToken, isAdmin } from "../middleware/auth.js";

const router = Router();

router.post("/login", login);
router.post("/register", register);
router.get("/verify", verifyToken);
router.get("/", authenticateToken, isAdmin, obtenerEmpleados);
router.get("/:id", authenticateToken, obtenerEmpleadoPorId);
router.post("/", authenticateToken, isAdmin, crearEmpleado);
router.put("/:id", authenticateToken, isAdmin, actualizarEmpleado);
router.delete("/:id", authenticateToken, isAdmin, eliminarEmpleado);

export default router;
