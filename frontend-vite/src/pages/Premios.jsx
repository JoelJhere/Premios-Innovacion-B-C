import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Calendar, Gift, Clock, AlertCircle, Ticket } from 'lucide-react';
import PaymentModal from '../components/PaymentModal';
import PrizeCard from '../components/PrizeCard';
import { API_URL } from '../config/api';

// ── ÍCONOS NATIVOS SVG ──
const FacebookIcon = ({ size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const InstagramIcon = ({ size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

const TikTokIcon = ({ size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
  </svg>
);

export default function Premios() {
  const location = useLocation();
  const [eventos, setEventos] = useState([]);
  const [filtroActivo, setFiltroActivo] = useState(location.state?.eventoSeleccionado || 'todos');  const [cargando, setCargando] = useState(true);
  const [premioSeleccionado, setPremioSeleccionado] = useState(null);

  useEffect(() => {
    if (location.state?.eventoSeleccionado) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFiltroActivo(location.state.eventoSeleccionado);
    }
  }, [location.state]);

  useEffect(() => {

    const fetchEventos = async () => {
      try {
        const res = await fetch(`${API_URL}/eventos`);
        if (!res.ok) throw new Error("Error en la respuesta del servidor");
        const data = await res.json(); 
        
        if (Array.isArray(data)) {
          const eventosActivos = data.filter(evt => evt.isActive);
          const eventosOrdenados = eventosActivos.sort((a, b) => new Date(a.salesEndDate) - new Date(b.salesEndDate));
          setEventos(eventosOrdenados);
        }
      } catch (error) {
        console.error("Error al cargar eventos:", error);
      } finally {
        setCargando(false);
      }
    };
    fetchEventos();
  }, []);

  const obtenerProductosFiltrados = () => {
    let productosMostrar = [];
    eventos.forEach(evento => {
      if (filtroActivo === 'todos' || evento.id === filtroActivo) {
        evento.products?.forEach(premio => {
          productosMostrar.push({
            id: premio.id,
            nombre: premio.name,
            descripcion: premio.description,
            imagen: premio.imageUrl,
            isReferential: premio.isReferential,
            precioTicket: evento.ticketPrice,
            eventoCierre: evento.salesEndDate,
            eventoFecha: evento.drawDate,
            eventoNombre: evento.name,
            eventoId: evento.id,
            fechaSorteo: new Date(evento.drawDate).toLocaleDateString('es-PE', { day: '2-digit', month: 'short' }).toUpperCase()
          });
        });
      }
    });
    
    return productosMostrar.sort((a, b) => new Date(a.eventoCierre) - new Date(b.eventoCierre));
  };

  const productosVisibles = obtenerProductosFiltrados();  
  const eventoActivo = eventos.find(e => e.id === filtroActivo);

  // 👇 LÓGICA DEL NUEVO BOTÓN ESTRATÉGICO 👇
  const ventasCerradas = eventoActivo ? new Date() > new Date(eventoActivo.salesEndDate) : false;

  const handleComprarTickets = () => {
    if (!eventoActivo || ventasCerradas) return;
    
    // Le pasamos al PaymentModal un "premio falso" que representa la entrada a todo el evento
    setPremioSeleccionado({
      eventoId: eventoActivo.id,
      precioTicket: eventoActivo.ticketPrice,
      nombre: `🎟️ Tickets Oficiales: ${eventoActivo.name}`
    });
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white pt-28 lg:pt-32 pb-12 px-4 md:px-8 overflow-x-hidden">
      <div className="max-w-7xl mx-auto">
        
        {/* CABECERA (REDISEÑADA PARA ACOMODAR EL BOTÓN) */}
        <div className="mb-8 opacity-0 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          
          <div className="flex flex-col lg:flex-row justify-between items-center lg:items-end gap-6 mb-6">
            <div className="text-center lg:text-left w-full lg:w-auto">
              <h1 className="text-4xl md:text-5xl font-black text-white mb-3">
                Catálogo de <span className="text-[#D4AF37] drop-shadow-[0_0_15px_rgba(212,175,55,0.4)]">Premios</span>
              </h1>
              <p className="text-gray-400 text-sm md:text-base">Filtra tu búsqueda por evento de sorteo (Ordenados por fecha de cierre):</p>
            </div>
            
            {/* 👇 NUEVO BOTÓN INTELIGENTE (SOLO APARECE SI HAY UN EVENTO SELECCIONADO) 👇 */}
            {eventoActivo && (
              <div className="w-full lg:w-auto shrink-0 flex flex-col items-center lg:items-end animate-fade-in-up">
                <button 
                  onClick={handleComprarTickets}
                  disabled={ventasCerradas}
                  className={`w-full lg:w-auto font-black uppercase tracking-widest px-8 py-4 lg:py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 ${
                    ventasCerradas
                      ? 'bg-gray-800 text-gray-500 cursor-not-allowed border border-gray-700'
                      : 'bg-gradient-to-r from-[#D4AF37] to-[#B8860B] text-black hover:scale-[1.02] shadow-[0_0_30px_rgba(212,175,55,0.4)]'
                  }`}
                >
                  <Ticket size={22} className={ventasCerradas ? "opacity-50" : ""} />
                  {ventasCerradas ? 'Ventas Cerradas' : 'Comprar Tickets Aquí'}
                </button>
                <span className="text-[10px] sm:text-xs text-gray-400 mt-2 tracking-wider text-center lg:text-right">
                  Participas por todos los premios de:<br className="block sm:hidden" /> <strong className="text-[#D4AF37] uppercase">{eventoActivo.name}</strong>
                </span>
              </div>
            )}
          </div>
          
          {/* BOTONES DE FILTRO */}
          <div className="flex flex-wrap justify-center md:justify-start gap-3 mt-6">
            <button 
              onClick={() => setFiltroActivo('todos')}
              className={`px-5 py-2 md:px-6 md:py-2.5 rounded-full font-bold text-xs md:text-sm transition-all border ${
                filtroActivo === 'todos' 
                  ? 'bg-[#D4AF37] border-[#D4AF37] text-black shadow-[0_0_15px_rgba(212,175,55,0.3)]' 
                  : 'bg-[#111111] border-white/10 text-gray-300 hover:border-white/30'
              }`}
            >
              Ver todos los premios
            </button>
            
            {eventos.map(evento => (
              <button 
                key={evento.id}
                onClick={() => setFiltroActivo(evento.id)}
                className={`px-5 py-2 md:px-6 md:py-2.5 rounded-full font-bold text-xs md:text-sm transition-all border ${
                  filtroActivo === evento.id 
                    ? 'bg-[#D4AF37] border-[#D4AF37] text-black shadow-[0_0_15px_rgba(212,175,55,0.3)]' 
                    : 'bg-[#111111] border-white/10 text-gray-300 hover:border-white/30'
                }`}
              >
                {evento.name}
              </button>
            ))}
          </div>

          {/* BANNER DE INFORMACIÓN DEL EVENTO */}
          {eventoActivo && (
            <div className="mt-8 bg-[#D4AF37]/5 border border-[#D4AF37]/20 rounded-2xl p-5 md:p-6 flex flex-col md:flex-row gap-5 md:gap-6 md:items-center animate-fade-in-up">
              <div className="flex-1">
                <h3 className="text-[#D4AF37] font-bold text-sm md:text-[15px] mb-2 flex items-center gap-2">
                  <Clock size={18} /> Cierre de Ventas
                </h3>
                <p className="text-xs md:text-sm text-gray-300">
                  Podrás adquirir tus tickets hasta el <strong className="text-white">{new Date(eventoActivo.salesEndDate).toLocaleString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}</strong>. ¡Después de esta fecha, el sistema no aceptará compras!
                </p>
              </div>
              <div className="w-px h-16 bg-[#D4AF37]/20 hidden md:block"></div>
              <div className="h-px w-full bg-[#D4AF37]/20 block md:hidden"></div>
              <div className="flex-1">
                <h3 className="text-white font-bold text-sm md:text-[15px] mb-2 flex items-center gap-2">
                  <Calendar size={18} className="text-[#D4AF37]" /> Fecha del Sorteo
                </h3>
                <p className="text-xs md:text-sm text-gray-300 mb-3">
                  El evento se realizará totalmente en vivo el <strong className="text-white">{new Date(eventoActivo.drawDate).toLocaleString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}</strong>.
                </p>
                
                {/* BOTONES INTERACTIVOS DE REDES SOCIALES */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 bg-black/50 p-3 border border-white/5 rounded-xl w-fit">
                  <span className="text-gray-400 text-[11px] md:text-xs font-bold uppercase tracking-wider">🎥 Sigue la transmisión:</span>
                  <div className="flex gap-2">
                    <a href="https://www.facebook.com/share/1DspzwmuLM/" target="_blank" rel="noopener noreferrer" className="bg-[#1877F2]/20 hover:bg-[#1877F2] text-[#1877F2] hover:text-white p-2 rounded-lg transition-all" title="Facebook">
                      <FacebookIcon size={18} />
                    </a>
                    <a href="https://www.instagram.com/premios_bc" target="_blank" rel="noopener noreferrer" className="bg-[#E1306C]/20 hover:bg-gradient-to-tr hover:from-[#F56040] hover:to-[#833AB4] text-[#E1306C] hover:text-white p-2 rounded-lg transition-all" title="Instagram">
                      <InstagramIcon size={18} />
                    </a>
                    <a href="https://www.tiktok.com/@premios_bc1?_r=1&_t=ZS-96vnJ8OYVmx" target="_blank" rel="noopener noreferrer" className="bg-white/10 hover:bg-white text-white hover:text-black p-2 rounded-lg transition-all" title="TikTok">
                      <TikTokIcon size={18} />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {!eventoActivo && !cargando && eventos.length > 0 && (
            <div className="mt-6 md:mt-8 flex items-center gap-2 text-xs md:text-sm text-gray-500 bg-[#111111] w-full md:w-fit px-4 py-3 md:py-2 rounded-lg border border-white/5 animate-fade-in-up text-center md:text-left justify-center md:justify-start">
              <AlertCircle size={16} className="text-[#D4AF37] shrink-0" />
              <span>Selecciona un sorteo arriba para ver su fecha límite de compra.</span>
            </div>
          )}
        </div>

        {cargando && (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 md:h-12 md:w-12 border-t-2 border-b-2 border-[#D4AF37]"></div>
          </div>
        )}

        {!cargando && productosVisibles.length === 0 && (
          <div className="text-center py-16 md:py-20 bg-[#111111] border border-white/5 rounded-3xl opacity-0 animate-fade-in-up mx-2 md:mx-0" style={{ animationDelay: '0.2s' }}>
            <Gift className="mx-auto h-12 w-12 md:h-16 md:w-16 text-gray-600 mb-4" />
            <h3 className="text-lg md:text-xl font-bold text-white">Aún no hay premios publicados</h3>
            <p className="text-gray-500 text-sm md:text-base mt-2">Vuelve pronto para ver los nuevos sorteos.</p>
          </div>
        )}

        {/* GRID DE PRODUCTOS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 md:gap-8">            
          {productosVisibles.map((premio, index) => (
            <div 
              key={premio.id} 
              className="opacity-0 animate-fade-in-up"
              style={{ animationDelay: `${0.2 + (index * 0.1)}s` }}
            >
              <PrizeCard 
                premio={premio} 
                // 👇 Solo mostramos el botón si el usuario está en "todos"
                textoBoton={filtroActivo === 'todos' ? 'Ir al Sorteo' : null}
                onBotonClick={
                  filtroActivo === 'todos' 
                    ? () => {
                        // 1. Filtramos el evento de este premio
                        setFiltroActivo(premio.eventoId);
                        // 2. Deslizamos suavemente hacia arriba para que vea el botón de compra
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      } 
                    : null
                }
              />
            </div>
          ))}
        </div>

      </div>

      <PaymentModal 
        isOpen={!!premioSeleccionado} 
        onClose={() => setPremioSeleccionado(null)} 
        premio={premioSeleccionado} 
        onForceOpen={(premioRecuperado) => setPremioSeleccionado(premioRecuperado)}

      />
      
    </div>
  );
}