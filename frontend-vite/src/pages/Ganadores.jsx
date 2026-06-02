import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Ticket, CheckCircle2, Calendar, Star, Fingerprint, ChevronDown } from 'lucide-react';
import { API_URL } from '../config/api';

/* ── Custom Dropdown (Fix bug visual móvil) ── */
function CustomSelect({ icon: Icon, value, onChange, options, placeholder }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const selected = options.find(o => o.value === value);

  return (
    <div ref={ref} className="relative w-full" style={{ isolation: 'isolate' }}>
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center gap-2 sm:gap-3 bg-[#1a1a1a] border border-white/10 rounded-xl px-3 sm:px-4 py-3 sm:py-3.5 text-left transition-all hover:border-[#D4AF37]/40 focus:outline-none focus:border-[#D4AF37]"
        style={{ boxShadow: open ? '0 0 0 2px rgba(212,175,55,0.25)' : 'none' }}
      >
        <Icon className="text-[#D4AF37] shrink-0 w-[14px] h-[14px] sm:w-[17px] sm:h-[17px]" />
        <span className="flex-1 text-[11px] sm:text-sm font-semibold text-white truncate">
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className="text-gray-500 shrink-0 transition-transform duration-200 w-[14px] h-[14px] sm:w-[16px] sm:h-[16px]"
          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}
        />
      </button>

      {open && (
        <div
          className="absolute z-50 mt-2 w-full rounded-xl border border-white/10 overflow-hidden"
          style={{
            background: '#1e1e1e',
            boxShadow: '0 8px 32px rgba(0,0,0,0.9)',
            transform: 'translateZ(0)',   // ← fuerza GPU layer, elimina glitch
            willChange: 'transform',      // ← previene repaint en Android
          }}
        >
          {options.map(opt => (
            <button
              key={opt.value}
              type="button"
              onClick={() => { onChange(opt.value); setOpen(false); }}
              className="w-full text-left px-3 sm:px-4 py-3 text-[11px] sm:text-sm transition-colors"
              style={{
                color: opt.value === value ? '#D4AF37' : '#d1d5db',
                fontWeight: opt.value === value ? 700 : 500,
                background: opt.value === value ? 'rgba(212,175,55,0.08)' : 'transparent',
              }}
              onMouseEnter={e => { if (opt.value !== value) e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; }}
              onMouseLeave={e => { if (opt.value !== value) e.currentTarget.style.background = 'transparent'; }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Página principal ── */
export default function GanadoresPage() {
  const [ganadores, setGanadores] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [mesFiltro, setMesFiltro] = useState('TODOS');
  const [anioFiltro, setAnioFiltro] = useState('TODOS');

  useEffect(() => {
    const fetchGanadores = async () => {
      try {
        const res = await fetch(`${API_URL}/productos/ganadores`);
        const data = await res.json();
        if (Array.isArray(data)) setGanadores(data);
      } catch (error) {
        console.error('Error cargando ganadores:', error);
      } finally {
        setCargando(false);
      }
    };
    fetchGanadores();
  }, []);

  const formatearNombre = (nombreCompleto) => {
    if (!nombreCompleto) return 'Anónimo';
    const partes = nombreCompleto.trim().split(' ');
    if (partes.length === 1) return partes[0];
    return `${partes[0]} ${partes[1].charAt(0)}.`;
  };

  const formatearFecha = (fechaISO) => {
    const opciones = { day: 'numeric', month: 'short', year: 'numeric' };
    return new Date(fechaISO).toLocaleDateString('es-PE', opciones).toUpperCase();
  };

  const nombresMeses = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

  const mesesDisponibles = [...new Set(ganadores.map(g => new Date(g.event.drawDate).getMonth()))].sort();
  const aniosDisponibles = [...new Set(ganadores.map(g => new Date(g.event.drawDate).getFullYear()))].sort((a, b) => b - a);

  const opcionesMes = [
    { value: 'TODOS', label: 'Todos los meses' },
    ...mesesDisponibles.map(m => ({ value: String(m), label: nombresMeses[m] })),
  ];
  const opcionesAnio = [
    { value: 'TODOS', label: 'Todos los años' },
    ...aniosDisponibles.map(a => ({ value: String(a), label: String(a) })),
  ];

  const ganadoresFiltrados = ganadores.filter(g => {
    const fecha = new Date(g.event.drawDate);
    const cumpleMes = mesFiltro === 'TODOS' || fecha.getMonth().toString() === mesFiltro;
    const cumpleAnio = anioFiltro === 'TODOS' || fecha.getFullYear().toString() === anioFiltro;
    return cumpleMes && cumpleAnio;
  });

  return (
    <main className="min-h-screen bg-[#0A0A0A] overflow-x-hidden pb-24 pt-28 sm:pt-20 md:pt-36">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* ── Cabecera ── */}
        <div className="text-center mb-10 md:mb-16">
          <div className="flex justify-center mb-6">
            <div className="bg-[#D4AF37]/10 p-4 sm:p-5 rounded-full border border-[#D4AF37]/25 shadow-[0_0_40px_rgba(212,175,55,0.12)]">
              <Trophy size={40} className="text-[#D4AF37] sm:hidden" />
              <Trophy size={48} className="text-[#D4AF37] hidden sm:block" />
            </div>
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white mb-4 sm:mb-5 uppercase tracking-tight">
            Nuestros <span className="text-[#D4AF37] drop-shadow-[0_0_20px_rgba(212,175,55,0.35)]">Ganadores</span>
          </h1>
          <p className="text-gray-400 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed">
            La transparencia es nuestro mayor premio. Conoce a los afortunados que ya están
            disfrutando de los mejores premios gracias a Innovación B&amp;C.
          </p>
        </div>

        {/* ── Filtros ── */}
        <div className="mb-10 md:mb-16 max-w-xl mx-auto w-full" style={{ position: 'relative', zIndex: 10 }}>
          <div className="grid grid-cols-2 gap-2 sm:gap-4">
            <CustomSelect icon={Calendar} value={mesFiltro} onChange={setMesFiltro} options={opcionesMes} placeholder="Todos los meses" />
            <CustomSelect icon={Trophy} value={anioFiltro} onChange={setAnioFiltro} options={opcionesAnio} placeholder="Todos los años" />
          </div>
        </div>

        {/* ── Estado de Carga / Vacío ── */}
        {cargando ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 sm:h-14 sm:w-14 border-t-4 border-b-4 border-[#D4AF37]" />
          </div>
        ) : ganadoresFiltrados.length === 0 ? (
          <div className="text-center py-20 bg-[#111] border border-white/5 rounded-3xl max-w-2xl mx-auto">
            <Trophy size={48} className="text-gray-700 mx-auto mb-4" />
            <h3 className="text-white font-bold text-lg sm:text-xl mb-2">Aún no hay ganadores en esta fecha</h3>
            <p className="text-gray-500 text-sm sm:text-base">Pronto anunciaremos a los afortunados.</p>
          </div>
        ) : (
          /* ── GRID DE GANADORES ── */
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 md:gap-8">
            {ganadoresFiltrados.map((ganador, index) => (
              <div
                key={ganador.id}
                className="bg-[#111] border border-white/5 rounded-2xl overflow-hidden shadow-xl hover:border-[#D4AF37]/30 transition-all duration-300 hover:-translate-y-1.5 flex flex-col group opacity-0 animate-fade-in-up"
                style={{ animationDelay: `${0.2 + index * 0.1}s`, animationFillMode: 'forwards' }}
              >
                {/* Imagen del Premio */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#1a1a1a]">
                  {ganador.imageUrl ? (
                    <img
                      src={ganador.imageUrl}
                      alt={ganador.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-90 group-hover:opacity-100"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Trophy size={40} className="text-gray-800" />
                    </div>
                  )}
                  {/* Etiqueta Entregado */}
                  <div className="absolute top-2 left-2 sm:top-3 sm:left-3 bg-green-500/90 backdrop-blur-md px-2 py-1 sm:px-2.5 rounded-md border border-green-400/60 flex items-center gap-1 shadow-md z-10">
                    <CheckCircle2 size={10} className="text-white sm:w-3 sm:h-3" />
                    <span className="text-[8px] sm:text-[9px] font-black text-white uppercase tracking-wider">Entregado</span>
                  </div>
                </div>

                {/* Cuerpo de la Tarjeta */}
                <div className="p-3 sm:p-4 md:p-5 flex flex-col flex-1">
                  
                  {/* Etiqueta de Evento */}
                  <div className="inline-block bg-[#D4AF37] text-black text-[8px] sm:text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded w-max mb-2">
                    {ganador.event.name}
                  </div>

                  <h3 className="text-sm sm:text-base md:text-lg font-black text-white mb-1 line-clamp-1 group-hover:text-[#D4AF37] transition-colors">
                    {ganador.name}
                  </h3>

                  <div className="flex items-center gap-1.5 text-gray-500 text-[9px] sm:text-xs mb-3 sm:mb-4 pb-3 sm:pb-4 border-b border-white/10 mt-auto">
                    <Calendar size={12} className="text-[#D4AF37] shrink-0" />
                    <span className="truncate">Sorteado el {formatearFecha(ganador.event.drawDate)}</span>
                  </div>

                  {/* Tarjeta de Ganador Oficial */}
                  <div className="bg-[#1a1a1a] rounded-xl p-2.5 sm:p-4 border border-white/5 relative overflow-hidden group-hover:border-[#D4AF37]/20 transition-colors">
                    <p className="text-[8px] sm:text-[9px] text-gray-500 uppercase font-bold tracking-widest mb-0.5 sm:mb-1">
                      Ganador
                    </p>
                    <p className="text-sm sm:text-lg font-black text-white mb-2 sm:mb-3 truncate">
                      {formatearNombre(ganador.winningTicket.order.customer.fullName)}
                    </p>

                    <div className="space-y-1.5 sm:space-y-2 relative z-10">
                      {/* Fila Ticket */}
                      <div className="flex items-center justify-between gap-1 sm:gap-2 bg-black/60 px-2 py-1.5 sm:px-3 sm:py-2 rounded-lg border border-white/5">
                        <div className="flex items-center gap-1.5 shrink-0">
                          <Ticket size={11} className="text-[#D4AF37] sm:w-3 sm:h-3" />
                          <span className="hidden sm:inline text-[9px] text-gray-400 uppercase font-bold">Ticket</span>
                        </div>
                        <span className="font-mono text-[#D4AF37] font-black text-[10px] sm:text-sm tracking-widest truncate">
                          {ganador.winningTicket.ticketCode}
                        </span>
                      </div>
                      
                      {/* Fila Hash ID */}
                      <div className="flex items-center justify-between gap-1 sm:gap-2 bg-black/60 px-2 py-1.5 sm:px-3 sm:py-2 rounded-lg border border-white/5">
                        <div className="flex items-center gap-1.5 shrink-0">
                          <Fingerprint size={11} className="text-gray-500 sm:w-3 sm:h-3" />
                          <span className="hidden sm:inline text-[9px] text-gray-400 uppercase font-bold">Hash</span>
                        </div>
                        <span className="font-mono text-gray-500 font-bold text-[9px] sm:text-[10px] truncate max-w-[80px] sm:max-w-[100px]" title={ganador.winningTicket.securityHash}>
                          {ganador.winningTicket.securityHash.substring(0, 10)}...
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── Footer ── */}
        <div className="mt-16 md:mt-20 text-center">
          <div className="inline-flex items-center justify-center gap-2 sm:gap-3 bg-[#D4AF37]/5 border border-[#D4AF37]/20 rounded-full px-5 py-3 sm:px-6 sm:py-3.5 hover:bg-[#D4AF37]/10 transition-colors">
            <Star size={15} className="text-[#D4AF37] fill-[#D4AF37] shrink-0" />
            <p className="text-gray-300 text-xs sm:text-sm">
              ¿Quieres ser el próximo ganador?{' '}
              <Link to="/" className="text-[#D4AF37] font-black hover:underline underline-offset-4 ml-1 transition-all hover:drop-shadow-[0_0_10px_rgba(212,175,55,0.8)]">
                Participa ahora
              </Link>
            </p>
          </div>
        </div>

      </div>
    </main>
  );
}