import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, User } from 'lucide-react';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');
  
  const location = useLocation();
  const pathname = location.pathname;

  useEffect(() => {
    const verificarSesion = async () => {
      try {
        const token = localStorage.getItem('customerToken');
        const data = localStorage.getItem('customerData');
        
        if (token && data) {
          const user = JSON.parse(data);
          setIsLoggedIn(true);
          const nombreSeguro = user?.fullName || 'Usuario';
          setUserName(nombreSeguro.split(' ')[0]); 
        } else {
          setIsLoggedIn(false);
          setUserName('');
        }
      } catch (error) {
        console.error("Error al verificar la sesión:", error);
        localStorage.removeItem('customerToken');
        localStorage.removeItem('customerData');
        setIsLoggedIn(false);
      }
    };

    verificarSesion();
  }, [pathname]);

  const navLinks = [
    { name: 'INICIO', path: '/' },
    { name: 'PREMIOS', path: '/premios' },
    { name: 'GANADORES', path: '/ganadores' },
    { name: 'NOSOTROS', path: '/nosotros' },
  ];

  const closeMenu = () => setIsOpen(false);

  return (
    <nav className="fixed top-0 left-0 w-full z-[1000] bg-[#0A0A0A]/95 backdrop-blur-md border-b border-[#D4AF37]/30 shadow-lg">
      <div className="max-w-[1900px] mx-auto px-4 lg:px-6">
        <div className="flex items-center justify-between h-20 lg:h-24">
          
          {/* Logo — sin animación para evitar glitch GPU en Android */}
          <Link to="/" className="flex-shrink-0 relative z-[1001]" onClick={closeMenu}>
            <img 
              src="/logo.png" 
              alt="Logo" 
              className="object-contain w-[50px] h-[50px] lg:w-[85px] lg:h-[85px] drop-shadow-[0_0_15px_rgba(212,175,55,3)]" 
            />
          </Link>

          {/* Menú Desktop */}
          <div className="hidden lg:flex items-center space-x-12">
            {navLinks.map((item) => (
              <Link key={item.name} to={item.path} className={`font-bold text-lg tracking-wider transition-colors ${pathname === item.path ? 'text-[#D4AF37]' : 'text-white hover:text-[#D4AF37]'}`}>
                {item.name}
              </Link>
            ))}
          </div>

          {/* Botones derecha */}
          <div className="flex items-center gap-4 relative z-[1001]">
            {isLoggedIn ? (
              <Link 
                to="/mi-cuenta" 
                onClick={closeMenu}
                className="flex items-center gap-2 border border-[#D4AF37] text-[#D4AF37] px-4 py-2 lg:px-6 lg:py-2.5 rounded-lg lg:rounded-xl text-xs lg:text-base font-extrabold hover:bg-[#D4AF37] hover:text-[#0A0A0A] transition-all"
              >
                <User size={18} />
                <span className="hidden sm:inline">Hola, {userName}</span>
                <span className="sm:hidden">Perfil</span>
              </Link>
            ) : (
              <Link 
                to="/iniciar-sesion" 
                onClick={closeMenu}
                className="border border-[#D4AF37] text-[#D4AF37] px-4 py-2 lg:px-8 lg:py-2.5 rounded-lg lg:rounded-xl text-xs lg:text-base font-extrabold hover:bg-[#D4AF37] hover:text-[#0A0A0A] transition-all"
              >
                Iniciar sesión
              </Link>
            )}

            <button 
              className="lg:hidden text-white p-1 focus:outline-none" 
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <X size={28} className="text-[#D4AF37]" /> : <Menu size={28} className="text-[#D4AF37]" />}
            </button>
          </div>
        </div>
      </div>

      {/* Menú móvil desplegable */}
      <div className={`lg:hidden absolute top-20 left-0 w-full bg-[#0A0A0A] border-b border-[#D4AF37]/30 transition-all duration-300 overflow-hidden z-[1002] ${isOpen ? 'max-h-[400px] opacity-100 py-4 shadow-2xl' : 'max-h-0 opacity-0 py-0'}`}>        
        <div className="flex flex-col items-center space-y-6 px-4">
          {navLinks.map((item) => (
            <Link 
              key={item.name} 
              to={item.path} 
              onClick={closeMenu}
              className={`text-sm font-black uppercase tracking-widest transition-colors w-full text-center py-2 ${
                pathname === item.path 
                  ? 'text-[#D4AF37] drop-shadow-[0_0_8px_rgba(212,175,55,0.4)]' 
                  : 'text-gray-300 hover:text-white'
              }`}
            >
              {item.name}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}