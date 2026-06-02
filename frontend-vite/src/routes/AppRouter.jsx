import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer'; // 👈 1. Importamos el Footer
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

const MainLayout = ({ children }) => {
  const location = useLocation();
  
  const isAdminRoute = location.pathname.startsWith('/panel-innovacion') || location.pathname.startsWith('/dashboard');
  const isAuthRoute = location.pathname === '/iniciar-sesion'; 

  const hideLayout = isAdminRoute || isAuthRoute; // Cambié el nombre para que tenga más sentido

  return (
    <div className="flex flex-col min-h-screen">
      {/* 2. Mostramos el Navbar si no es zona de Admin/Login */}
      {!hideLayout && <Navbar />}
      
      <main className={`flex-1 ${!hideLayout ? 'pt-24' : ''}`}>
        {children}
      </main>

      {/* 3. Mostramos el Footer si no es zona de Admin/Login */}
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
          <Route path="/dashboard" element={<DashboardAdmin />} />
          
        </Routes>
      </MainLayout>
    </BrowserRouter>
  );
}