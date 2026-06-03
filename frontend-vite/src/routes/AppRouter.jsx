import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer'; 
import Home from '../pages/Home';
import Premios from '../pages/Premios';
import Ganadores from '../pages/Ganadores'; 
import AdminLogin from '../pages/panel-innovacion/AdminLogin';
import Terminos from '../pages/Terminos';
import IniciarSesion from '../pages/IniciarSesion';
import MiCuenta from '../pages/MiCuenta';
import DashboardAdmin from '../pages/panel-innovacion/Dashboard';
import Nosotros from '../pages/Nosotros';
import LibroReclamaciones from '../pages/LibroReclamaciones';
import ScrollToTop from '../components/ScrollToTop';

// 🛡️ 1. NUEVO: El Guardia de Seguridad para el Panel
const ProtectedAdminRoute = ({ children }) => {
  // Aquí lee el token o sesión que guardas al iniciar sesión.
  // OJO: Si guardaste la sesión con otro nombre, cambia 'token' por el nombre correcto.
  const isAuth = localStorage.getItem('Token'); 

  if (!isAuth) {
    // Si no hay token (no inició sesión), lo patea directo al login
    return <Navigate to="/panel-innovacion" replace />;
  }

  // Si tiene el token, lo deja pasar al Dashboard
  return children;
};

const MainLayout = ({ children }) => {
  const location = useLocation();
  
  const isAdminRoute = location.pathname.startsWith('/panel-innovacion') || location.pathname.startsWith('/dashboard');
  const isAuthRoute = location.pathname === '/iniciar-sesion'; 

  const hideLayout = isAdminRoute || isAuthRoute; 

  return (
    <div className="flex flex-col min-h-screen">
      {!hideLayout && <Navbar />}
      
      <main className={`flex-1 ${!hideLayout ? 'pt-24' : ''}`}>
        {children}
      </main>

      {!hideLayout && <Footer />}
    </div>
  );
};

export default function AppRouter() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <MainLayout>
        <Routes>
          {/* ==============================
              RUTAS PÚBLICAS Y DEL CLIENTE 
              ============================== */}
          <Route path="/" element={<Home />} />
          <Route path="/premios" element={<Premios />} />
          <Route path="/ganadores" element={<Ganadores />} /> 
          <Route path="/terminos" element={<Terminos />} />
          <Route path="/iniciar-sesion" element={<IniciarSesion />} />
          <Route path="/mi-cuenta" element={<MiCuenta />} />
          <Route path="/nosotros" element={<Nosotros />} />
          <Route path="/libro-reclamaciones" element={<LibroReclamaciones />} />

          {/* ==============================
              RUTAS PRIVADAS DEL DUEÑO 
              ============================== */}
          <Route path="/panel-innovacion" element={<AdminLogin />} />
          
          {/* 🛡️ 2. NUEVO: Envolvemos el Dashboard con el Guardia */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedAdminRoute>
                <DashboardAdmin />
              </ProtectedAdminRoute>
            } 
          />
          
        </Routes>
      </MainLayout>
    </BrowserRouter>
  );
}