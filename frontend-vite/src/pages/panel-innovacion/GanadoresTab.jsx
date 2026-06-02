import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trophy, Search, CheckCircle, XCircle, Gift, ChevronDown } from 'lucide-react';
import { API_URL } from '../../config/api';

export default function GanadoresTab() {
  const navigate = useNavigate();
  const [eventos, setEventos] = useState([]);
  const [eventoSeleccionado, setEventoSeleccionado] = useState('');
  
  const [premios, setPremios] = useState([]);
  const [tickets, setTickets] = useState([]); 
  const [cargando, setCargando] = useState(false);

  // NUEVOS ESTADOS PARA EL BUSCADOR INTELIGENTE
  const [busquedas, setBusquedas] = useState({}); // Lo que el usuario escribe
  const [dropdownsAbiertos, setDropdownsAbiertos] = useState({}); // Controla qué lista está abierta
  const [selecciones, setSelecciones] = useState({}); // El ID final que elige
  const dropdownRefs = useRef({}); // Para cerrar al hacer clic afuera

  const manejarErrorSesion = () => {
    alert("🔒 Tu sesión ha expirado por inactividad. Por favor, vuelve a ingresar.");
    localStorage.removeItem('adminToken');
    navigate('/panel-innovacion');
  };

  // 1. Cargar Eventos
  useEffect(() => {
    const fetchEventos = async () => {
      try {
        const res = await fetch(`${API_URL}/eventos`, { credentials: 'include' });
        if (res.status === 401) return manejarErrorSesion();
        const data = await res.json();
        
        if (Array.isArray(data)) {
          const ordenados = data.sort((a, b) => new Date(b.drawDate) - new Date(a.drawDate));
          setEventos(ordenados);
          if (ordenados.length > 0) setEventoSeleccionado(ordenados[0].id);
        }
      } catch (error) {
        console.error("Error cargando eventos", error);
      }
    };
    fetchEventos();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 2. Cargar Premios y Tickets
  const cargarDatosEvento = async () => {
    if (!eventoSeleccionado) return;
    
    setCargando(true);
    try {
      const token = localStorage.getItem('adminToken');
      
      const [resPremios, resTickets] = await Promise.all([
        fetch(`${API_URL}/admin/premios/${eventoSeleccionado}/ganadores`, { 
          headers: { 'Authorization': `Bearer ${token}` }, credentials: 'include' 
        }),
        fetch(`${API_URL}/admin/tickets/${eventoSeleccionado}`, { 
          headers: { 'Authorization': `Bearer ${token}` }, credentials: 'include' 
        })
      ]);

      if (resPremios.status === 401 || resTickets.status === 401) return manejarErrorSesion();

      const premiosData = await resPremios.json();
      const ticketsData = await resTickets.json();

      setPremios(premiosData);
      setTickets(ticketsData);
    } catch (error) {
      console.error("Error cargando datos del evento", error);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    if (eventoSeleccionado) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      cargarDatosEvento();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventoSeleccionado]);

  // Cerrar menús al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      Object.keys(dropdownRefs.current).forEach(id => {
        if (dropdownRefs.current[id] && !dropdownRefs.current[id].contains(event.target)) {
          setDropdownsAbiertos(prev => ({ ...prev, [id]: false }));
        }
      });
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // 3. Asignar Ganador
  const asignarGanador = async (productoId) => {
    const ticketId = selecciones[productoId];
    if (!ticketId) return alert("Por favor, busca y selecciona un ticket ganador de la lista primero.");

    if (!window.confirm("¿Confirmar este ticket como el ganador oficial del premio?")) return;

    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`${API_URL}/admin/premios/${productoId}/asignar-ganador`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ ticketId }),
        credentials: 'include'
      });

      if (res.status === 401) return manejarErrorSesion();
      if (!res.ok) throw new Error("Error al asignar");
      
      setSelecciones(prev => ({ ...prev, [productoId]: '' }));
      setBusquedas(prev => ({ ...prev, [productoId]: '' }));
      cargarDatosEvento();
      
    } catch (error) {
      console.error(error);
      alert("Hubo un error al asignar el ganador.");
    }
  };

  // 4. Quitar Ganador
  const quitarGanador = async (productoId) => {
    if (!window.confirm("¿Estás seguro de quitar a este ganador? El premio volverá a estar vacante.")) return;

    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`${API_URL}/admin/premios/${productoId}/quitar-ganador`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` },
        credentials: 'include'
      });

      if (res.status === 401) return manejarErrorSesion();
      if (!res.ok) throw new Error("Error al remover");
      
      cargarDatosEvento();
    } catch (error) {
      console.error(error);
      alert("Hubo un error al quitar el ganador.");
    }
  };

  // 5. FUNCIONES PARA EL BUSCADOR INTELIGENTE
  const handleBusquedaChange = (productoId, texto) => {
    setBusquedas({ ...busquedas, [productoId]: texto });
    setDropdownsAbiertos({ ...dropdownsAbiertos, [productoId]: true });
    setSelecciones({ ...selecciones, [productoId]: '' }); // Borra selección si edita
  };

  const seleccionarTicket = (productoId, ticket) => {
    setSelecciones({ ...selecciones, [productoId]: ticket.id });
    setBusquedas({ ...busquedas, [productoId]: `${ticket.ticketCode} - ${ticket.order.customer.fullName}` });
    setDropdownsAbiertos({ ...dropdownsAbiertos, [productoId]: false });
  };

  return (
    <div className="max-w-7xl mx-auto animate-in fade-in duration-300 pb-24 md:pb-16">
      
      <header className="mb-6 md:mb-8 flex flex-col lg:flex-row justify-between lg:items-center gap-4">
        <div className="flex items-center gap-3">
          <Trophy className="text-[#D4AF37]" size={32} />
          <h1 className="text-2xl md:text-3xl font-black text-white uppercase tracking-wider">
            Gestión de Ganadores
          </h1>
        </div>
        
        <select 
          value={eventoSeleccionado}
          onChange={(e) => setEventoSeleccionado(e.target.value)}
          className="w-full sm:w-auto bg-[#111] border border-white/10 rounded-xl py-3.5 md:py-3 px-4 text-white focus:border-[#D4AF37] focus:outline-none transition-colors shadow-lg"
        >
          {eventos.map(e => (
            <option key={e.id} value={e.id}>
              {e.name} {e.isActive ? '(Activo)' : '(Finalizado)'}
            </option>
          ))}
        </select>
      </header>

      {cargando ? (
        <div className="flex flex-col justify-center items-center py-20 bg-[#111] border border-white/10 rounded-3xl shadow-2xl">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#D4AF37]"></div>
          <p className="mt-4 text-[#D4AF37] font-bold">Cargando premios y tickets...</p>
        </div>
      ) : premios.length === 0 ? (
        <div className="flex flex-col justify-center items-center py-20 bg-[#111] border border-white/10 rounded-3xl opacity-50 shadow-2xl">
          <Gift size={64} className="text-gray-600 mb-4" />
          <p className="text-gray-400 font-medium">Este sorteo aún no tiene premios registrados.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 md:gap-8">
          {premios.map(premio => {
            
            // 👇 FILTRO: Buscamos tickets disponibles que coincidan con lo que escribió el admin
            const busquedaActual = (busquedas[premio.id] || '').toLowerCase();
            const ticketsDisponibles = tickets.filter(t => !t.isWinner);
            const ticketsFiltrados = busquedaActual === '' 
              ? ticketsDisponibles 
              : ticketsDisponibles.filter(t => 
                  t.ticketCode.toLowerCase().includes(busquedaActual) || 
                  t.order.customer.fullName.toLowerCase().includes(busquedaActual) ||
                  t.order.customer.dni.includes(busquedaActual)
                );

            return (
              <div 
                key={premio.id} 
                className={`bg-[#111] border border-white/10 rounded-3xl shadow-2xl flex flex-col hover:border-white/20 transition-colors relative ${dropdownsAbiertos[premio.id] ? 'z-50' : 'z-10'}`}
              >
                <div className="h-56 md:h-48 w-full bg-[#1a1a1a] relative border-b border-white/10 flex items-center justify-center overflow-hidden rounded-t-3xl">
                  {premio.imageUrl ? (
                    <img src={premio.imageUrl} alt={premio.name} className="w-full h-full object-cover opacity-80 hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <Gift size={48} className="text-gray-600" />
                  )}
                  <div className="absolute bottom-0 w-full bg-gradient-to-t from-black via-black/80 to-transparent p-4 pt-16">
                    <h3 className="text-xl font-black text-white drop-shadow-md leading-tight">{premio.name}</h3>
                  </div>
                </div>

                <div className="p-5 md:p-6 flex-1 flex flex-col justify-center">
                  
                  {/* SI YA TIENE GANADOR */}
                  {premio.winningTicket ? (
                    <div className="bg-green-500/10 border border-green-500/20 rounded-2xl p-5 text-center relative overflow-hidden group">
                      <CheckCircle className="text-green-500 mx-auto mb-2" size={32} />
                      <p className="text-[11px] text-green-400 uppercase font-black tracking-widest mb-2">Ganador Declarado</p>
                      <p className="text-white font-bold text-xl leading-tight truncate">
                        {premio.winningTicket.order.customer.fullName}
                      </p>
                      <p className="text-gray-400 text-sm mt-1 font-mono">
                        DNI: {premio.winningTicket.order.customer.dni}
                      </p>
                      <div className="mt-4 inline-block bg-black/50 px-4 py-1.5 rounded-lg border border-white/5">
                        <span className="text-[#D4AF37] font-black tracking-widest text-lg">{premio.winningTicket.ticketCode}</span>
                      </div>
                      <button 
                        onClick={() => quitarGanador(premio.id)}
                        className="absolute top-3 right-3 text-gray-400 hover:text-red-500 hover:bg-red-500/10 bg-black/50 p-2 rounded-xl lg:opacity-0 group-hover:opacity-100 transition-all border border-transparent hover:border-red-500/20"
                        title="Quitar Ganador"
                      >
                        <XCircle size={18} />
                      </button>
                    </div>
                  ) : (
                    
                    /* 👇 SI ESTÁ VACANTE: BUSCADOR INTELIGENTE 👇 */
                    <div className="flex flex-col h-full justify-center">
                      <label className="text-xs text-gray-400 uppercase font-bold tracking-widest mb-3 flex items-center gap-1.5">
                        <Search size={14} className="text-[#D4AF37]"/> Buscar Ticket Ganador
                      </label>
                      
                      {/* CONTENEDOR DEL COMBOBOX */}
                      <div className="relative mb-5" ref={el => dropdownRefs.current[premio.id] = el}>
                        
                        <div className="relative">
                          <input
                            type="text"
                            placeholder="Escribe el ticket o nombre..."
                            value={busquedas[premio.id] || ''}
                            onChange={(e) => handleBusquedaChange(premio.id, e.target.value)}
                            onClick={() => setDropdownsAbiertos({ ...dropdownsAbiertos, [premio.id]: true })}
                            className="w-full bg-black border border-white/10 rounded-xl px-4 py-3.5 md:py-3 text-sm md:text-base text-white focus:border-[#D4AF37] focus:outline-none transition-colors shadow-inner pr-10"
                          />
                          <ChevronDown size={16} className={`absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 transition-transform ${dropdownsAbiertos[premio.id] ? 'rotate-180' : ''}`} />
                        </div>

                        {/* LISTA DESPLEGABLE */}
                        {dropdownsAbiertos[premio.id] && (
                          <div className="absolute z-50 w-full mt-2 bg-[#1a1a1a] border border-white/10 rounded-xl shadow-2xl overflow-hidden max-h-60 overflow-y-auto custom-scrollbar">
                            {ticketsFiltrados.length === 0 ? (
                              <div className="px-4 py-3 text-sm text-gray-500 text-center">No se encontraron tickets...</div>
                            ) : (
                              ticketsFiltrados.map(t => (
                                <button
                                  key={t.id}
                                  onClick={() => seleccionarTicket(premio.id, t)}
                                  className="w-full text-left px-4 py-3 text-sm border-b border-white/5 last:border-0 hover:bg-[#D4AF37]/10 hover:text-white transition-colors"
                                >
                                  <span className="text-[#D4AF37] font-mono font-bold">{t.ticketCode}</span>
                                  <span className="text-gray-300 ml-2">{t.order.customer.fullName}</span>
                                  <span className="text-gray-500 ml-1 text-xs">({t.order.customer.dni})</span>
                                </button>
                              ))
                            )}
                          </div>
                        )}
                      </div>

                      <button 
                        onClick={() => asignarGanador(premio.id)}
                        className={`w-full py-4 md:py-3.5 rounded-xl transition-all flex justify-center items-center gap-2 text-base font-black uppercase tracking-wider ${
                          selecciones[premio.id] 
                            ? 'bg-[#D4AF37] hover:bg-[#b5952f] text-black shadow-[0_0_15px_rgba(212,175,55,0.15)] hover:scale-105 active:scale-95' 
                            : 'bg-white/5 text-gray-500 cursor-not-allowed border border-white/10'
                        }`}
                      >
                        <Trophy size={20} /> Declarar Ganador
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}