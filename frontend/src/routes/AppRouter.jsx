import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";
import AdminDashboard from "../pages/AdminDashboard";
import EmployeeDashboard from "../pages/EmployeeDashboard";
import ProveedoresPage from "../pages/ProveedoresPage";
import EmpleadosPage from "../pages/EmpleadosPage";
import IngredientesPage from "../pages/IngredientesPage";
import RecetasPage from "../pages/RecetasPage";
import ProductosPage from "../pages/ProductosPage";
import VentasPage from "../pages/VentasPage"; // ✅ Agregar

const PrivateRoute = ({ children, requireAdmin = false }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return <div className="loading">Cargando...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  if (requireAdmin && !isAdmin) {
    return <Navigate to="/employee/dashboard" />;
  }

  return children;
};

const AppRouter = () => {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={
          isAuthenticated ? (
            isAdmin ? (
              <Navigate to="/admin/dashboard" />
            ) : (
              <Navigate to="/employee/dashboard" />
            )
          ) : (
            <LoginPage />
          )
        }
      />
      <Route path="/register" element={<RegisterPage />} />

      {/* Rutas de Administrador */}
      <Route
        path="/admin/dashboard"
        element={
          <PrivateRoute requireAdmin>
            <AdminDashboard />
          </PrivateRoute>
        }
      />
      <Route
        path="/admin/proveedores"
        element={
          <PrivateRoute requireAdmin>
            <ProveedoresPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/admin/empleados"
        element={
          <PrivateRoute requireAdmin>
            <EmpleadosPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/admin/ingredientes"
        element={
          <PrivateRoute requireAdmin>
            <IngredientesPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/admin/recetas"
        element={
          <PrivateRoute requireAdmin>
            <RecetasPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/admin/productos"
        element={
          <PrivateRoute requireAdmin>
            <ProductosPage />
          </PrivateRoute>
        }
      />
      {/* ✅ AGREGAR RUTA DE VENTAS ADMIN */}
      <Route
        path="/admin/ventas"
        element={
          <PrivateRoute requireAdmin>
            <VentasPage />
          </PrivateRoute>
        }
      />

      {/* Rutas de Empleado */}
      <Route
        path="/employee/dashboard"
        element={
          <PrivateRoute>
            <EmployeeDashboard />
          </PrivateRoute>
        }
      />
      <Route
        path="/employee/recetas"
        element={
          <PrivateRoute>
            <RecetasPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/employee/productos"
        element={
          <PrivateRoute>
            <ProductosPage />
          </PrivateRoute>
        }
      />
      {/* ✅ AGREGAR RUTA DE VENTAS EMPLEADO */}
      <Route
        path="/employee/ventas"
        element={
          <PrivateRoute>
            <VentasPage />
          </PrivateRoute>
        }
      />

      {/* Redirección por defecto */}
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
};

export default AppRouter;
