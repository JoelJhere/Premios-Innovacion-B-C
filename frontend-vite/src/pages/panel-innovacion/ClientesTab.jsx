import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Search, Ticket, DollarSign, Mail, Phone } from 'lucide-react';
import { API_URL } from '../../config/api';

export default function ClientesTab() {
  const navigate = useNavigate();
  const [clientes, setClientes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  
  // 👇 NUEVO ESTADO PARA LA PAGINACIÓN
  const [registrosVisibles, setRegistrosVisibles] = useState(20);

  const manejarErrorSesion = () => {
    alert("🔒 Tu sesión ha expirado por inactividad. Por favor, vuelve a ingresar.");
    localStorage.removeItem('adminToken');
    navigate('/panel-innovacion');
  };

  useEffect(() => {
    const fetchClientes = async () => {
      try {
        const token = localStorage.getItem('adminToken');
        const res = await fetch(`${API_URL}/admin/clientes`, {
          headers: { 'Authorization': `Bearer ${token}` },
          credentials: 'include'
        });

        if (res.status === 401) return manejarErrorSesion();
        
        if (res.ok) {
          const data = await res.json();
          setClientes(data);
        }
      } catch (error) {
        console.error("Error al cargar clientes:", error);
      } finally {
        setCargando(false);
      }
    };

    fetchClientes();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clientesFiltrados = clientes.filter(c => {
    if (!busqueda) return true;
    const termino = busqueda.toLowerCase();
    return (
      c.fullName.toLowerCase().includes(termino) ||
      c.dni.includes(termino) ||
      c.email.toLowerCase().includes(termino) ||
      c.phone.includes(termino)
    );
  });

  // 👇 LÓGICA DE PAGINACIÓN: Cortamos el array filtrado hasta el límite visible
  const clientesMostrados = clientesFiltrados.slice(0, registrosVisibles);
  const hayMasRegistros = registrosVisibles < clientesFiltrados.length;

  return (
    <div className="max-w-7xl mx-auto animate-in fade-in duration-300 pb-24 md:pb-16">
      
      {/* CABECERA Y BUSCADOR */}
      <header className="mb-6 md:mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-8">
        <div className="flex items-center gap-3 shrink-0">
          <Users className="text-[#D4AF37]" size={32} />
          <h1 className="text-2xl md:text-3xl font-black text-white uppercase tracking-wider">
            Directorio de Clientes
          </h1>
        </div>
        
        <div className="relative w-full md:max-w-md">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search size={18} className="text-[#D4AF37]" />
          </div>
          <input
            type="text"
            placeholder="Buscar por nombre, DNI, correo o teléfono..."
            value={busqueda}
            onChange={(e) => {
              setBusqueda(e.target.value);
              setRegistrosVisibles(20); // Resetea la paginación al buscar algo nuevo
            }}
            className="w-full bg-[#111] border border-white/10 rounded-xl py-3.5 md:py-3 pl-12 pr-4 text-white text-sm md:text-base placeholder-gray-500 focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37]/50 transition-all shadow-inner"
          />
        </div>
      </header>

      {/* ESTADOS DE CARGA Y VACÍO */}
      {cargando && (
        <div className="flex flex-col justify-center items-center py-20 bg-[#111] border border-white/10 rounded-3xl shadow-2xl">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#D4AF37]"></div>
          <p className="mt-4 text-[#D4AF37] font-bold tracking-widest uppercase text-sm animate-pulse">Cargando directorio...</p>
        </div>
      )}

      {!cargando && clientesFiltrados.length === 0 && (
        <div className="flex flex-col justify-center items-center py-20 bg-[#111] border border-white/10 rounded-3xl opacity-50 shadow-2xl">
          <Users size={64} className="text-gray-600 mb-4" />
          {busqueda ? (
            <p className="text-gray-400 text-center">No se encontraron clientes para <br/><span className="text-white font-bold">&quot;{busqueda}&quot;</span>.</p>
          ) : (
            <p className="text-gray-500 font-medium">Aún no hay clientes en la base de datos.</p>
          )}
        </div>
      )}

      {!cargando && clientesFiltrados.length > 0 && (
        <>
          {/* ── VISTA MÓVIL (Tarjetas Optimizadas para GPU) ── */}
          <div className="md:hidden space-y-4">
            {/* 👇 Cambiamos clientesFiltrados.map por clientesMostrados.map */}
            {clientesMostrados.map((cliente) => (
              <div key={cliente.id} className="bg-[#111] border border-gray-800 rounded-2xl p-5 shadow-md flex flex-col gap-4">
                <div className="pr-4">
                  <h3 className="text-white font-black text-lg leading-tight truncate">{cliente.fullName}</h3>
                  <p className="text-gray-400 text-xs mt-1 font-mono tracking-wider">DNI: {cliente.dni}</p>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <Mail size={14} className="text-[#D4AF37]" /> <span className="truncate">{cliente.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <Phone size={14} className="text-[#D4AF37]" /> <span>{cliente.phone}</span>
                  </div>
                </div>

                <div className="flex justify-between items-center bg-[#000000] rounded-xl p-3 border border-gray-800 mt-1">
                  <div className="text-center">
                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest flex items-center gap-1 justify-center mb-1">
                      <Ticket size={12} /> Compras
                    </p>
                    <p className="text-white font-black text-base">{cliente.totalTickets}</p>
                  </div>
                  <div className="w-px h-8 bg-gray-800"></div>
                  <div className="text-center">
                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest flex items-center gap-1 justify-center mb-1">
                      <DollarSign size={12} /> Gastado
                    </p>
                    <p className="text-green-500 font-black text-base">S/ {Number(cliente.totalGastado || 0).toFixed(2)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* ── VISTA PC (Tabla) ── */}
          <div className="hidden md:block bg-[#111] border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-400">
                <thead className="bg-[#1a1a1a] text-xs uppercase text-[#D4AF37] font-black tracking-wider border-b border-white/10">
                  <tr>
                    <th className="px-6 py-5">Cliente</th>
                    <th className="px-6 py-5">Contacto</th>
                    <th className="px-6 py-5 text-center">Tkt. Comprados</th>
                    <th className="px-6 py-5 text-right">Total Gastado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {/* 👇 Cambiamos clientesFiltrados.map por clientesMostrados.map */}
                  {clientesMostrados.map((cliente) => (
                    <tr key={cliente.id} className="hover:bg-white/5 transition-colors group">
                      <td className="px-6 py-4">
                        <p className="text-white font-bold text-base leading-tight group-hover:text-[#D4AF37] transition-colors">{cliente.fullName}</p>
                        <p className="text-xs text-gray-500 mt-1 font-mono tracking-wider">
                          DNI: {cliente.dni}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1.5">
                          <p className="flex items-center gap-2 text-xs"><Mail size={12} className="text-gray-500"/> {cliente.email}</p>
                          <p className="flex items-center gap-2 text-xs"><Phone size={12} className="text-gray-500"/> {cliente.phone}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="bg-white/5 border border-white/10 text-white font-black px-4 py-1.5 rounded-lg">
                          {cliente.totalTickets}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right font-black text-green-500 text-base">
                        S/ {Number(cliente.totalGastado || 0).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 👇 BOTÓN "CARGAR MÁS" (Visible en Móvil y PC) */}
          {hayMasRegistros && (
            <div className="mt-8 flex justify-center">
              <button
                onClick={() => setRegistrosVisibles(prev => prev + 20)}
                className="bg-transparent border border-[#D4AF37]/30 text-[#D4AF37] hover:bg-[#D4AF37]/10 hover:text-white font-bold py-3 px-8 rounded-xl transition-all text-sm shadow-[0_0_10px_rgba(212,175,55,0.05)]"
              >
                Mostrar más clientes ({clientesFiltrados.length - registrosVisibles} ocultos)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}