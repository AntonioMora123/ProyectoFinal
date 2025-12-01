import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from "./context/AuthContext";
import AppRouter from "./routes/AppRouter";
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminDashboard from './pages/AdminDashboard';
import EmployeeDashboard from './pages/EmployeeDashboard';
import ProveedoresPage from './pages/ProveedoresPage';
import IngredientesPage from './pages/IngredientesPage';

function App() {
  return (
     <AuthProvider>
    <AppRouter>
      <Router>
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/employee/dashboard" element={<EmployeeDashboard />} />
          <Route path="/admin/proveedores" element={<ProveedoresPage />} />
          <Route path="/admin/ingredientes" element={<IngredientesPage />} />
        </Routes>
      </Router>
    </AppRouter>
     </AuthProvider>
  );
}

export default App;
