// Roles
export const ROLES = {
  ADMIN: 1,
  EMPLEADO: 2,
};

// API base URL (ajústalo si usas proxy o variable)
export const API_URL = "/api";

// Rutas frontend
export const ROUTES = {
  LOGIN: "/login",
  ADMIN_DASHBOARD: "/admin-dashboard",
  EMPLOYEE_DASHBOARD: "/employee-dashboard",
};

// Mensajes de error comunes
export const ERROR_MESSAGES = {
  REQUIRED_FIELDS: "Todos los campos obligatorios deben llenarse.",
  PASSWORD_LENGTH: "La contraseña debe tener al menos 6 caracteres.",
  PASSWORD_MISMATCH: "Las contraseñas no coinciden.",
  CONNECTION: "Error de conexión. Intenta de nuevo.",
};
