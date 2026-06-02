import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Printer, CheckCircle, AlertTriangle, RotateCcw } from 'lucide-react';
import { API_URL } from '../../config/api';

export default function ImpresionTab() {
  const navigate = useNavigate();
  const [eventos, setEventos] = useState([]);
  const [eventoSeleccionado, setEventoSeleccionado] = useState('');
  const [tickets, setTickets] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);
  const [ticketsAImprimir, setTicketsAImprimir] = useState([]);

  const manejarErrorSesion = () => {
    alert("🔒 Por seguridad, tu sesión ha expirado tras un tiempo de inactividad. Por favor, vuelve a ingresar.");
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminData');
    navigate('/panel-innovacion'); 
  };
    
  useEffect(() => {
    const fetchEventos = async () => {
      try {
        const res = await fetch(`${API_URL}/eventos`, {
          credentials: 'include'
        });
        
        if (res.status === 401) return manejarErrorSesion(); 

        const data = await res.json();
        if (Array.isArray(data)) {
          const activos = data.filter(e => e.isActive);
          const ordenados = activos.sort((a, b) => new Date(a.drawDate) - new Date(b.drawDate));
          setEventos(ordenados);
          if (ordenados.length > 0) {
            setEventoSeleccionado(ordenados[0].id);
          }
        }
      } catch (error) {
        console.error("Error cargando eventos", error);
      }
    };
    fetchEventos();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!eventoSeleccionado) return;
    const fetchTickets = async () => {
      setCargando(true);
      try {
        const res = await fetch(`${API_URL}/admin/tickets/${eventoSeleccionado}`, {
          credentials: 'include' 
        });
        
        if (res.status === 401) return manejarErrorSesion(); 

        if (res.ok) {
          const data = await res.json();
          setTickets(data);
        }
      } catch (error) {
        console.error("Error cargando tickets", error);
      } finally {
        setCargando(false);
      }
    };
    fetchTickets();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventoSeleccionado]);

  const ticketsPendientes = tickets.filter(t => !t.isPrinted);
  const ticketsImpresos = tickets.filter(t => t.isPrinted);

  const handleImprimir = () => {
    if (ticketsPendientes.length === 0) return alert("No hay tickets pendientes para imprimir.");
    
    setTicketsAImprimir(ticketsPendientes);
    
    setTimeout(() => {
      window.print();
      setMostrarConfirmacion(true);
    }, 150); 
  };

  const confirmarImpresion = async () => {
    try {
      const ticketIds = ticketsAImprimir.map(t => t.id);
      
      const res = await fetch(`${API_URL}/admin/tickets/marcar-impresos`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ ticketIds }),
        credentials: 'include' 
      });
      
      if (res.status === 401) return manejarErrorSesion(); 
      if (!res.ok) throw new Error("Error al actualizar estado");
      
      alert("Tickets marcados como impresos exitosamente.");
      setMostrarConfirmacion(false);
      
      const resUpdated = await fetch(`${API_URL}/admin/tickets/${eventoSeleccionado}`, {
        credentials: 'include' 
      });
      setTickets(await resUpdated.json());
      
    } catch (error) {
      alert(error.message);
    }
  };

  const revertirImpresion = async (ticketId) => {
    if(!window.confirm("¿Estás seguro de devolver este ticket a 'Pendiente de impresión'?")) return;
    try {
      const res = await fetch(`${API_URL}/admin/tickets/revertir-impresion/${ticketId}`, {
        method: 'PUT',
        credentials: 'include' 
      });
      
      if (res.status === 401) return manejarErrorSesion(); 

      if (res.ok) {
        const resUpdated = await fetch(`${API_URL}/admin/tickets/${eventoSeleccionado}`, {
          credentials: 'include' 
        });
        setTickets(await resUpdated.json());
      }
    } catch (error) {
      console.error(error);
    }
  };

  const formatearNombrePrivado = (nombreCompleto) => {
    if (!nombreCompleto) return "Anónimo";
    const partes = nombreCompleto.trim().split(" ");
    if (partes.length === 1) return partes[0];
    return `${partes[0]} ${partes[1].charAt(0)}.`;
  };

  const obtenerTamanioFuente = (codigo) => {
    if (!codigo) return 'text-5xl'; 
    const longitud = codigo.length;
    
    if (longitud <= 4) return 'text-6xl';      
    if (longitud <= 6) return 'text-5xl';      
    if (longitud <= 8) return 'text-4xl';      
    return 'text-3xl tracking-normal';         
  };

  return (
    <>
    
      {/* ========================================================================= */}
      {/* MAGIA DE IMPRESIÓN: Rompemos las reglas CSS globales solo para el papel */}
      {/* ========================================================================= */}
      <style>{`
        @media print {
          @page { 
            margin: 0; 
          }
          /* MATAMOS EL BUG DEL 100VH QUE CORTA TUS TICKETS */
          html, body, #root, main, div {
            height: auto !important;
            min-height: auto !important;
            max-height: none !important;
            overflow: visible !important;
          }
          body {
            background-color: white !important;
          }
          
          /* OCULTAMOS TODA LA WEB ADMINISTRATIVA */
          .no-print {
            display: none !important;
          }

          /* MOSTRAMOS SOLO EL ROLLO DE TICKETS, POSICIONADO AL TOPE IZQUIERDO */
          .print-only {
            display: block !important;
            position: absolute !important;
            top: 0 !important;
            left: 0 !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            background-color: white !important;
          }

          /* FORMATO ESTRICTO DE IMPRESORA TÉRMICA */
          .ticket-termico {
            width: 72mm;
            padding: 2mm 5mm;
            /* PROHIBIDO CORTAR ESTE CONTENEDOR POR LA MITAD */
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            font-family: sans-serif;
            color: black !important;
            background-color: white !important;
            /* LÍNEA DE CORTE Y ESPACIO PARA LA CUCHILLA */
            border-bottom: 2px dashed black;
            margin-bottom: 8mm; 
            padding-bottom: 5mm;
          }
        }
      `}</style>

      {/* ========================================================= */}
      {/* VISTA WEB ADMINISTRATIVA (Se oculta totalmente al imprimir) */}
      {/* ========================================================= */}
      <div className="no-print max-w-7xl mx-auto animate-in fade-in duration-300 pb-28 md:pb-10">
        <header className="mb-6 md:mb-8 flex flex-col lg:flex-row justify-between lg:items-center gap-4">
          <h1 className="text-2xl md:text-3xl font-black text-white uppercase tracking-wider">
            Centro de Impresión
          </h1>
          <div className="flex flex-col sm:flex-row gap-3 md:gap-4 items-stretch sm:items-center">
            <select
              value={eventoSeleccionado}
              onChange={(e) => setEventoSeleccionado(e.target.value)}
              className="w-full sm:w-auto bg-[#111] border border-white/10 rounded-xl py-3.5 md:py-3 px-4 text-white focus:border-[#D4AF37] focus:outline-none transition-colors"
            >
              <option value="">Selecciona un evento...</option>
              {eventos.map(e => (
                <option key={e.id} value={e.id}>
                  {e.name} (Cierra: {new Date(e.salesEndDate).toLocaleDateString()})
                </option>
              ))}
            </select>
            <button
              onClick={handleImprimir}
              disabled={ticketsPendientes.length === 0}
              className="w-full sm:w-auto justify-center bg-[#D4AF37] text-black font-extrabold py-3.5 md:py-3 px-6 rounded-xl flex items-center gap-2 hover:scale-105 transition-all disabled:opacity-50 disabled:hover:scale-100 shadow-[0_0_15px_rgba(212,175,55,0.2)]"
            >
              <Printer size={20} />
              Imprimir Lote ({ticketsPendientes.length})
            </button>
          </div>
        </header>

        {cargando ? (
          <div className="flex flex-col justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#D4AF37]"></div>
            <p className="mt-4 text-[#D4AF37] font-bold">Cargando tickets...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
            {/* Pendientes */}
            <div className="bg-[#111] border border-white/10 rounded-3xl p-5 md:p-6 shadow-2xl flex flex-col h-[500px] md:h-[600px]">
              <h3 className="text-lg md:text-xl font-bold text-white mb-4 md:mb-6 flex items-center justify-between border-b border-white/10 pb-4 shrink-0">
                <span className="flex items-center gap-2"><AlertTriangle className="text-yellow-500" /> Pendientes</span>
                <span className="bg-yellow-500/20 text-yellow-500 text-xs py-1 px-3 rounded-full">{ticketsPendientes.length}</span>
              </h3>
              <div className="flex-1 space-y-3 overflow-y-auto pr-2 custom-scrollbar">
                {ticketsPendientes.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center opacity-50">
                    <CheckCircle size={48} className="text-gray-500 mb-4" />
                    <p className="text-gray-500 text-sm text-center">Todo está impreso.</p>
                  </div>
                ) : (
                  ticketsPendientes.map(ticket => (
                    <div key={ticket.id} className="bg-black border border-white/5 p-4 rounded-xl flex justify-between items-center transition-colors hover:bg-white/5">
                      <div className="min-w-0 pr-4">
                        <p className="text-[#D4AF37] font-mono font-bold text-sm md:text-base">{ticket.ticketCode}</p>
                        <p className="text-white text-[11px] md:text-xs font-bold uppercase truncate">{ticket.order?.customer?.fullName}</p>
                      </div>
                      <span className="bg-yellow-500/20 text-yellow-500 text-[9px] md:text-[10px] uppercase font-black px-2 py-1 rounded shrink-0">
                        Pendiente
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Historial */}
            <div className="bg-[#111] border border-white/10 rounded-3xl p-5 md:p-6 shadow-2xl opacity-80 hover:opacity-100 transition-opacity flex flex-col h-[500px] md:h-[600px]">
              <h3 className="text-lg md:text-xl font-bold text-gray-300 mb-4 md:mb-6 flex items-center justify-between border-b border-white/10 pb-4 shrink-0">
                <span className="flex items-center gap-2"><CheckCircle className="text-green-500" /> Historial</span>
                <span className="bg-green-500/20 text-green-500 text-xs py-1 px-3 rounded-full">{ticketsImpresos.length}</span>
              </h3>
              <div className="flex-1 space-y-3 overflow-y-auto pr-2 custom-scrollbar">
                {ticketsImpresos.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center opacity-50">
                    <Printer size={48} className="text-gray-600 mb-4" />
                    <p className="text-gray-500 text-sm text-center">Aún no hay tickets impresos.</p>
                  </div>
                ) : (
                  ticketsImpresos.map(ticket => (
                    <div key={ticket.id} className="bg-black border border-white/5 p-3 md:p-4 rounded-xl flex justify-between items-center group transition-colors hover:bg-white/5">
                      <div className="min-w-0 pr-2">
                        <p className="text-gray-400 font-mono text-xs md:text-sm font-bold">{ticket.ticketCode}</p>
                        <p className="text-gray-500 text-[10px] md:text-xs uppercase truncate">{ticket.order?.customer?.fullName}</p>
                      </div>
                      <button
                        onClick={() => revertirImpresion(ticket.id)}
                        className="opacity-100 lg:opacity-0 lg:group-hover:opacity-100 p-2 md:p-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg md:rounded-xl transition-all shrink-0"
                        title="Revertir a pendiente"
                      >
                        <RotateCcw size={16} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        )}
      </div>

      {/* Modal Confirmación */}
      {mostrarConfirmacion && (
        <div className="no-print fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#111] border border-[#D4AF37]/30 rounded-3xl p-6 md:p-8 max-w-md w-full shadow-[0_0_50px_rgba(212,175,55,0.1)] text-center animate-in zoom-in-95 duration-200">
            <Printer size={48} className="text-[#D4AF37] mx-auto mb-4" />
            <h2 className="text-xl md:text-2xl font-black text-white mb-2">¿Impresión Exitosa?</h2>
            <p className="text-sm md:text-base text-gray-400 mb-8">
              Verifica físicamente que los <strong className="text-white">{ticketsAImprimir.length} tickets</strong> hayan salido correctamente. ¿Salió todo bien?
            </p>
            <div className="flex flex-col sm:flex-row gap-3 md:gap-4">
              <button onClick={() => setMostrarConfirmacion(false)} className="w-full sm:flex-1 bg-white/5 hover:bg-white/10 text-white font-bold py-3.5 md:py-3 rounded-xl transition-all">
                Atasco / Error
              </button>
              <button onClick={confirmarImpresion} className="w-full sm:flex-1 bg-green-500 text-black font-extrabold py-3.5 md:py-3 rounded-xl hover:bg-green-400 transition-all shadow-[0_0_20px_rgba(34,197,94,0.3)] hover:scale-105">
                Sí, Confirmar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =============================================================== */}
      {/* ROLLO DE IMPRESIÓN TERMICA (Solo visible en la ventana de imprimir) */}
      {/* =============================================================== */}
      <div className="hidden print-only">
        {ticketsAImprimir.map((ticket) => (
          <div key={ticket.id} className="ticket-termico">
            
            <div className="text-center border-b-2 border-black pb-2 mb-2">
              <h3 className="font-bold text-[14px] uppercase tracking-wider text-black leading-tight">
                {ticket.order?.event?.name || "SORTEO INNOVACIÓN"}
              </h3>
              <h1 className="font-black text-[16px] mt-1 text-black">TICKET OFICIAL</h1>
            </div>
            
            <div className="flex flex-col items-center justify-center py-2 text-center overflow-hidden">
              <span className="text-gray-600 font-bold uppercase tracking-widest text-[12px] mb-1">N° Correlativo</span>
              
              <span className={`font-black text-black leading-none my-1 whitespace-nowrap overflow-hidden text-center max-w-full ${obtenerTamanioFuente(ticket.ticketCode)}`}>
                {ticket.ticketCode}
              </span>

              <span className="font-bold text-xl text-black uppercase mt-1">
                ({formatearNombrePrivado(ticket.order?.customer?.fullName)})
              </span>
            </div>
            
            <div className="mt-2 pt-2 border-t-2 border-black flex flex-col items-center gap-1">
              <p className="font-bold text-[14px] text-black">Valor: S/ {ticket.order?.event?.ticketPrice || "0.00"}</p>
              <p className="text-[10px] font-mono font-bold text-gray-500 uppercase truncate w-full text-center">
                Ref: {ticket.securityHash?.substring(0, 16) || "N/A"}
              </p>
            </div>

          </div>
        ))}
      </div>
    </>
  );
}