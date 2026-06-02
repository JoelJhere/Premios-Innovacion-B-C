import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { LogOut, LayoutDashboard, Gift, CreditCard, Printer, Scan, Trophy , Users } from 'lucide-react'; 
import { API_URL } from '../../config/api';

// IMPORTACIONES ACTIVADAS
import VentasTab from './VentasTab';
import EventosTab from './EventosTab';
import ImpresionTab from './ImpresionTab'; 
import EscanerTab from './EscanerTab';
import GanadoresTab from './GanadoresTab';
import ResumenTab from './ResumenTab';
import ClientesTab from './ClientesTab';

export default function DashboardAdmin() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'resumen'); 

  // 🔥 EL TRUCO MAGICO: Escuchamos la URL en todo momento
  useEffect(() => {
    const tabDesdeUrl = searchParams.get('tab');
    // Actualizamos la pestaña si la URL cambia y es diferente a la actual
    if (tabDesdeUrl && tabDesdeUrl !== activeTab) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setActiveTab(tabDesdeUrl);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]); // Se ejecuta cada vez que la URL cambie

  // Función mejorada para cambiar de pestaña
  const cambiarPestana = (idTab) => {
    setActiveTab(idTab);
    // Cambiamos la URL para que quede limpia (ej: /dashboard?tab=eventos)
    setSearchParams({ tab: idTab });
  };

  const handleLogout = async () => {
    try {
      await fetch(`${API_URL}/admin-auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
      
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminData');
      
      navigate('/panel-innovacion');
    } catch (error) {
      console.error("Error al cerrar sesión", error);
    }
  };

  const navItems = [
    { id: 'resumen', icon: LayoutDashboard, label: 'Resumen' },
    { id: 'ventas', icon: CreditCard, label: 'Ventas' },
    { id: 'eventos', icon: Gift, label: 'Eventos' },
    { id: 'impresion', icon: Printer, label: 'Imprimir' },
    { id: 'escaner', icon: Scan, label: 'Escáner' },
    { id: 'ganadores', icon: Trophy, label: 'Ganadores' },
    { id: 'clientes', icon: Users, label: 'Clientes' },
  ];

  return (
    <div className="h-dvh w-full bg-black flex flex-col md:flex-row overflow-hidden relative">
      
      {/* HEADER MÓVIL */}
      <header className="md:hidden shrink-0 bg-[#0a0a0a] h-16 border-b border-white/10 flex items-center justify-between px-5 z-40 print:hidden">
        <h2 className="text-[#D4AF37] font-black uppercase tracking-widest text-lg">B&C Admin</h2>
        <button onClick={handleLogout} className="text-red-500 bg-red-500/10 p-2 rounded-lg hover:bg-red-500/20 transition-colors">
          <LogOut size={20} />
        </button>
      </header>

      {/* SIDEBAR PC */}
      <aside className="hidden md:flex w-64 bg-[#0a0a0a] border-r border-white/10 flex-col h-full print:hidden">
        <div className="h-20 flex items-center justify-center border-b border-white/10 shrink-0">
          <h2 className="text-[#D4AF37] font-black uppercase tracking-widest text-xl">B&C Admin</h2>
        </div>
        
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => cambiarPestana(item.id)} // <-- CORRECCIÓN AQUÍ
                className={`w-full flex items-center gap-3 font-bold px-4 py-3.5 rounded-xl transition-all ${
                  activeTab === item.id
                    ? 'bg-[#D4AF37] text-black shadow-[0_0_15px_rgba(212,175,55,0.2)] scale-[1.02]'
                    : 'text-gray-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon size={20} /> 
                {item.id === 'ventas' ? 'Ventas / Yape' : item.label}
              </button>
            )
          })}
        </nav>
        
        <div className="p-4 border-t border-white/10 shrink-0">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 text-red-500 hover:bg-red-500/10 font-bold px-4 py-3.5 rounded-xl transition-colors"
          >
            <LogOut size={20} /> Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* CONTENIDO PRINCIPAL */}
      <main className="flex-1 overflow-y-auto p-4 pb-28 md:p-8 md:pb-16 relative print:overflow-visible print:p-0">        
        <div className="max-w-7xl mx-auto h-full animate-in fade-in duration-300">

          {/* COMPONENTES REALES CONECTADOS */}
          {activeTab === 'resumen' && <ResumenTab />}
          {activeTab === 'ventas' && <VentasTab />}
          {activeTab === 'eventos' && <EventosTab />}
          {activeTab === 'impresion' && <ImpresionTab />}
          {activeTab === 'escaner' && <EscanerTab />}
          {activeTab === 'ganadores' && <GanadoresTab />}
          {activeTab === 'clientes' && <ClientesTab />}

        </div>
      </main>

      {/* BARRA DE NAVEGACIÓN INFERIOR MÓVIL */}
      <nav className="md:hidden absolute bottom-0 left-0 w-full h-[72px] bg-[#0a0a0a]/95 backdrop-blur-md border-t border-white/10 z-50 flex justify-around items-center px-1 pb-2 print:hidden">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => cambiarPestana(item.id)} // <-- CORRECCIÓN AQUÍ TAMBIÉN
              className="flex flex-col items-center justify-center w-full h-full relative"
            >
              {isActive && (
                <span className="absolute top-0 w-10 h-1 bg-[#D4AF37] rounded-b-full shadow-[0_0_10px_rgba(212,175,55,0.5)]"></span>
              )}
              <Icon 
                size={22} 
                className={`mt-1 transition-all duration-300 ${isActive ? 'text-[#D4AF37] -translate-y-0.5' : 'text-gray-500'}`} 
              />
              <span className={`text-[10px] mt-1 font-bold tracking-wide transition-colors ${isActive ? 'text-[#D4AF37]' : 'text-gray-500'}`}>
                {item.label}
              </span>
            </button>
          )
        })}
      </nav>

    </div>
  );
}