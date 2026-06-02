import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle, XCircle, Search, CalendarDays, Ticket, Smartphone } from 'lucide-react';
import { API_URL } from '../../config/api'; 

export default function VentasTab() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [ordenes, setOrdenes] = useState([]);
  const [cargandoOrdenes, setCargandoOrdenes] = useState(true);
  const [busqueda, setBusqueda] = useState(searchParams.get('search') || '');
  
  // 👇 NUEVO ESTADO PARA LA PAGINACIÓN
  const [registrosVisibles, setRegistrosVisibles] = useState(20);

  const manejarErrorSesion = () => {
    alert("🔒 Por seguridad, tu sesión ha expirado tras un tiempo de inactividad. Por favor, vuelve a ingresar.");
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminData');
    navigate('/panel-innovacion'); 
  };

  const fetchOrdenes = async () => {
    setCargandoOrdenes(true);
    try {
      const res = await fetch(`${API_URL}/ordenes`, { 
        credentials: 'include' 
      });
      
      if (res.status === 401) return manejarErrorSesion(); 
      
      if (!res.ok) throw new Error(`Error del servidor: ${res.status}`);
      
      const data = await res.json();
      if (Array.isArray(data)) {
        const ordenadas = data.sort((a, b) => {
          if (a.status === 'PENDIENTE' && b.status !== 'PENDIENTE') return -1;
          if (a.status !== 'PENDIENTE' && b.status === 'PENDIENTE') return 1;
          return new Date(b.createdAt) - new Date(a.createdAt);
        });
        setOrdenes(ordenadas);
      }
    } catch (error) {
      console.error("Error cargando órdenes:", error);
    } finally {
      setCargandoOrdenes(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchOrdenes();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cambiarEstadoOrden = async (id, nuevoEstado) => {
    if (!window.confirm(`¿Estás seguro de marcar esta orden como ${nuevoEstado}?`)) return;
    try {
      const res = await fetch(`${API_URL}/ordenes/${id}/estado`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: nuevoEstado }),
        credentials: 'include', 
      });
      
      if (res.status === 401) return manejarErrorSesion(); 
      if (!res.ok) throw new Error("Error al actualizar");
      
      fetchOrdenes();
    } catch (error) {
      alert(error.message);
    }
  };

  const ordenesFiltradas = ordenes.filter(orden => {
    if (!busqueda) return true;
    const termino = busqueda.toLowerCase();
    return (
      orden.customer?.fullName?.toLowerCase().includes(termino) ||
      orden.customer?.dni?.includes(termino) ||
      orden.customer?.phone?.includes(termino) ||
      orden.yapeTxId?.toLowerCase().includes(termino)
    );
  });

  // 👇 LÓGICA DE PAGINACIÓN: Cortamos el array filtrado hasta el límite visible
  const ordenesMostradas = ordenesFiltradas.slice(0, registrosVisibles);
  const hayMasRegistros = registrosVisibles < ordenesFiltradas.length;

  const getStatusColor = (status) => {
    if (status === 'APROBADO') return 'bg-green-500/20 text-green-500 border-green-500/30';
    if (status === 'RECHAZADO') return 'bg-red-500/20 text-red-500 border-red-500/30';
    return 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30';
  };

  return (
    <div className="max-w-7xl mx-auto animate-in fade-in duration-300 pb-32 md:pb-16">
      {/* CABECERA Y BUSCADOR */}
      <header className="mb-6 md:mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-8">
        <h1 className="text-2xl md:text-3xl font-black text-white uppercase tracking-wider shrink-0">
          Ventas por Yape
        </h1>
        
        <div className="relative w-full md:max-w-md">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search size={18} className="text-[#D4AF37]" />
          </div>
          <input
            type="text"
            placeholder="Buscar por nombre, DNI o N° Yape..."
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
      {cargandoOrdenes && (
        <div className="flex flex-col justify-center items-center py-20 bg-[#111] border border-white/10 rounded-3xl">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#D4AF37]"></div>
          <p className="mt-4 text-[#D4AF37] font-bold tracking-widest uppercase text-sm animate-pulse">Cargando ventas...</p>
        </div>
      )}

      {!cargandoOrdenes && ordenesFiltradas.length === 0 && (
        <div className="flex flex-col justify-center items-center py-20 bg-[#111] border border-white/10 rounded-3xl opacity-50">
          <Smartphone size={64} className="text-gray-600 mb-4" />
          {busqueda ? (
            <p className="text-gray-400 text-center">No se encontraron resultados para <br/><span className="text-white font-bold">&quot;{busqueda}&quot;</span>.</p>
          ) : (
            <p className="text-gray-500 text-center font-medium">Aún no hay ventas registradas.</p>
          )}
        </div>
      )}

      {!cargandoOrdenes && ordenesFiltradas.length > 0 && (
        <>
          {/* VISTA MÓVIL (Tarjetas) */}
          <div className="md:hidden space-y-4">
            {/* 👇 Cambiamos ordenesFiltradas.map por ordenesMostradas.map */}
            {ordenesMostradas.map((orden) => (
              <div key={orden.id} className="bg-[#111] border border-white/10 rounded-2xl p-4 shadow-lg flex flex-col gap-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-white font-black text-lg leading-tight">{orden.customer?.fullName || 'N/A'}</h3>
                    <p className="text-gray-400 text-[11px] mt-0.5 tracking-wide">
                      {orden.customer?.dni || 'N/A'} <span className="mx-1">•</span> {orden.customer?.phone || 'N/A'}
                    </p>
                  </div>
                  <span className={`px-2 py-1 rounded border text-[9px] font-black uppercase tracking-wider ${getStatusColor(orden.status)}`}>
                    {orden.status}
                  </span>
                </div>

                <div className="bg-black/50 rounded-xl p-3 border border-white/5 space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-500 flex items-center gap-1.5"><CalendarDays size={14}/> Fecha</span>
                    <span className="text-gray-300 font-medium">{new Date(orden.createdAt).toLocaleDateString('es-PE')}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm border-t border-white/5 pt-2">
                    <span className="text-gray-500 flex items-center gap-1.5"><Ticket size={14}/> Sorteo</span>
                    <span className="text-white font-bold truncate max-w-[150px]">{orden.event?.name || 'Sorteo'}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm border-t border-white/5 pt-2">
                    <span className="text-gray-500">Tickets / Total</span>
                    <div className="flex items-center gap-2">
                      <span className="bg-white/10 px-2 py-0.5 rounded text-white font-bold">{orden.quantity} un.</span>
                      <span className="text-[#D4AF37] font-black text-base">S/ {orden.totalPrice}</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center text-sm border-t border-white/5 pt-2">
                    <span className="text-gray-500">N° Operación Yape</span>
                    <span className="bg-[#742284]/20 text-[#D78CE4] px-2 py-1 rounded font-mono font-bold tracking-widest text-xs border border-[#742284]/30">
                      {orden.yapeTxId}
                    </span>
                  </div>
                </div>

                {orden.status === 'PENDIENTE' && (
                  <div className="flex gap-3 mt-1">
                    <button
                      onClick={() => cambiarEstadoOrden(orden.id, 'RECHAZADO')}
                      className="flex-1 flex justify-center items-center gap-2 py-3 bg-red-500/10 text-red-500 font-bold rounded-xl border border-red-500/30 hover:bg-red-500/20 active:scale-95 transition-all"
                    >
                      <XCircle size={18} /> Rechazar
                    </button>
                    <button
                      onClick={() => cambiarEstadoOrden(orden.id, 'APROBADO')}
                      className="flex-[1.5] flex justify-center items-center gap-2 py-3 bg-green-500/10 text-green-500 font-black rounded-xl border border-green-500/30 hover:bg-green-500/20 active:scale-95 transition-all shadow-[0_0_15px_rgba(34,197,94,0.1)]"
                    >
                      <CheckCircle size={18} /> Aprobar Yape
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* VISTA PC (Tabla) */}
          <div className="hidden md:block bg-[#111] border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-400">
                <thead className="bg-[#1a1a1a] text-xs uppercase text-[#D4AF37] font-black tracking-wider">
                  <tr>
                    <th className="px-6 py-4 whitespace-nowrap">Fecha</th>
                    <th className="px-6 py-4">Cliente</th>
                    <th className="px-6 py-4">Sorteo</th>
                    <th className="px-6 py-4 text-center">Cant.</th>
                    <th className="px-6 py-4 text-right">Total</th>
                    <th className="px-6 py-4 text-center">N° Yape</th>
                    <th className="px-6 py-4 text-center">Estado</th>
                    <th className="px-6 py-4 text-center">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {/* 👇 Cambiamos ordenesFiltradas.map por ordenesMostradas.map */}
                  {ordenesMostradas.map((orden) => (
                    <tr key={orden.id} className="hover:bg-white/5 transition-colors group">
                      <td className="px-6 py-4 whitespace-nowrap">
                        {new Date(orden.createdAt).toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-white font-bold text-base leading-tight group-hover:text-[#D4AF37] transition-colors">{orden.customer?.fullName}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {orden.customer?.dni} <span className="mx-1">•</span> {orden.customer?.phone}
                        </p>
                      </td>
                      <td className="px-6 py-4 font-medium text-gray-300">{orden.event?.name}</td>
                      <td className="px-6 py-4 text-center">
                        <span className="bg-white/5 text-white font-bold px-3 py-1 rounded-lg">
                          {orden.quantity}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right font-black text-[#D4AF37] text-base whitespace-nowrap">
                        S/ {orden.totalPrice}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="bg-[#742284]/20 text-[#D78CE4] px-3 py-1.5 rounded-lg font-mono font-bold tracking-widest text-sm border border-[#742284]/30">
                          {orden.yapeTxId}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`px-3 py-1.5 rounded-full text-[10px] font-black tracking-wider uppercase border ${getStatusColor(orden.status)}`}>
                          {orden.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        {orden.status === 'PENDIENTE' ? (
                          <div className="flex justify-center gap-2">
                            <button
                              onClick={() => cambiarEstadoOrden(orden.id, 'RECHAZADO')}
                              className="p-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-xl transition-all border border-red-500/20 hover:border-red-500/50"
                              title="Rechazar"
                            >
                              <XCircle size={20} />
                            </button>
                            <button
                              onClick={() => cambiarEstadoOrden(orden.id, 'APROBADO')}
                              className="p-2.5 bg-green-500/10 hover:bg-green-500/20 text-green-500 rounded-xl transition-all border border-green-500/20 hover:border-green-500/50 shadow-[0_0_10px_rgba(34,197,94,0.1)]"
                              title="Aprobar"
                            >
                              <CheckCircle size={20} />
                            </button>
                          </div>
                        ) : (
                           <div className="w-full flex justify-center text-gray-600">—</div>
                        )}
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
                Mostrar más registros ({ordenesFiltradas.length - registrosVisibles} ocultos)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}