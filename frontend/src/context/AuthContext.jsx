import { createContext, useState, useContext, useEffect } from "react";
import { authAPI } from "../api/auth";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const usuarioGuardado = authAPI.getCurrentUser();
    if (usuarioGuardado) {
      setUsuario(usuarioGuardado);
    }
    setLoading(false);
  }, []);

  const login = async (correo, password) => {
    try {
      const response = await authAPI.login(correo, password);

      if (response.success) {
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("usuario", JSON.stringify(response.data.usuario));
        setUsuario(response.data.usuario);
        return { success: true };
      }

      return { success: false, message: response.message };
    } catch (error) {
      console.error("Error en login:", error);
      return {
        success: false,
        message:
          error.response?.data?.message ||
          "Error de conexión con el servidor",
      };
    }
  };

  const register = async (userData) => {
    try {
      const response = await authAPI.register(userData);

      if (response.success) {
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("usuario", JSON.stringify(response.data.usuario));
        setUsuario(response.data.usuario);
        return { success: true };
      }

      return { success: false, message: response.message };
    } catch (error) {
      console.error("Error en registro:", error);
      return {
        success: false,
        message:
          error.response?.data?.message ||
          "Error de conexión con el servidor",
      };
    }
  };

  const logout = () => {
    authAPI.logout();
    setUsuario(null);
  };

  const value = {
    usuario,
    login,
    register,
    logout,
    isAuthenticated: !!usuario,
    isAdmin: usuario?.rol === 1,
    isEmployee: usuario?.rol === 2,
    loading,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
