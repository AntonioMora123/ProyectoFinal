import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/auth.css";

// ✅ Importar el logo
import logoNikos from '../assets/logo-nikos.jpeg';

const LoginPage = () => {
  const [formData, setFormData] = useState({
    correo: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.correo || !formData.password) {
      setError("Por favor completa todos los campos");
      return;
    }

    setLoading(true);
    setError("");

    const result = await login(formData.correo, formData.password);

    setLoading(false);

    if (result.success) {
      // La redirección se maneja automáticamente por AppRouter
      navigate("/");
    } else {
      setError(result.message || "Error al iniciar sesión");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        {/* ✅ NUEVO: Logo y título arriba */}
        <div className="auth-header">
          <img src={logoNikos} alt="Niko's Burger Sport" className="auth-logo" />
          <h1 className="auth-brand-title">Sistema de Gestión</h1>
          <h2 className="auth-brand-subtitle">Niko's Burger Sport</h2>
        </div>

        <h1 className="auth-title">Iniciar Sesión</h1>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="correo">Correo Electrónico</label>
            <input
              type="email"
              id="correo"
              name="correo"
              value={formData.correo}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Contraseña</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Iniciando sesión..." : "Iniciar Sesión"}
          </button>
        </form>

        <p className="auth-link">
          ¿No tienes cuenta?{" "}
          <Link to="/register">Regístrate aquí</Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
