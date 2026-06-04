import { useState } from 'react';
import { Calendar, Clock, ChevronDownCircle } from 'lucide-react';

export default function PrizeCard({ premio, onComprar }) {
  // 👇 Estado para controlar el toque en celulares
  const [isExpanded, setIsExpanded] = useState(false);

  const handleImageError = (e) => {
    e.target.src = '/placeholder-premio.png'; 
  };

  const ahora = new Date();
  const fechaCierre = new Date(premio.eventoCierre);
  const ventasCerradas = premio.eventoCierre ? (ahora > fechaCierre) : false;

  return (
    <div className="bg-[#111111] border border-[#D4AF37]/20 rounded-2xl md:rounded-3xl overflow-hidden shadow-2xl group flex flex-col h-full transition-all duration-300 hover:-translate-y-2">
      
      {/* IMAGEN */}
      <div className="relative h-36 sm:h-48 lg:h-40 xl:h-48 w-full shrink-0 overflow-hidden bg-[#1a1a1a]">
        <img 
          src={premio.imagen} 
          alt={premio.nombre} 
          onError={handleImageError}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
        />

        {premio.isReferential && (
          <div className="absolute bottom-0 left-0 w-full bg-black/60 backdrop-blur-sm py-1 text-center border-t border-white/10 z-10">
            <span className="text-[9px] text-gray-300 font-medium uppercase tracking-widest">* Imagen Referencial</span>
          </div>
        )}

        <div className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-[#0A0A0A]/80 backdrop-blur-md px-2 py-1 sm:px-3 sm:py-1.5 rounded-full border border-[#D4AF37]/50 flex items-center gap-1 sm:gap-2 shadow-[0_0_10px_rgba(212,175,55,0.2)]">
          <Calendar size={12} className="text-[#D4AF37] sm:w-[14px] sm:h-[14px]" />
          <span className="text-[8px] sm:text-[10px] font-black text-white uppercase tracking-wider">{premio.fechaSorteo}</span>
        </div>
      </div>

      {/* CONTENIDO PRINCIPAL */}
      <div className="p-3 sm:p-5 lg:p-4 xl:p-5 flex flex-col flex-grow">
        
        {/* 👇 TÍTULO Y FLECHA (AHORA ES CLICKEABLE PARA CELULARES) 👇 */}
        <div 
          className="flex items-start gap-1.5 sm:gap-2 mb-1 sm:mb-2 cursor-pointer"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <ChevronDownCircle 
            size={16} 
            className={`shrink-0 mt-0.5 sm:mt-1 transition-transform duration-300 ${
              isExpanded 
                ? 'rotate-180 text-[#D4AF37]' 
                : 'text-gray-400 group-hover:rotate-180 group-hover:text-[#D4AF37]'
            }`} 
          />
          <h3 className={`text-sm sm:text-lg lg:text-base xl:text-lg font-bold transition-all duration-300 leading-tight ${
            isExpanded 
              ? 'line-clamp-none text-[#D4AF37]' 
              : 'line-clamp-2 sm:line-clamp-1 text-white group-hover:line-clamp-none group-hover:text-[#D4AF37]'
          }`}>
            {premio.nombre}
          </h3>
        </div>
        
        <p className={`text-gray-400 text-[10px] sm:text-xs lg:text-[11px] xl:text-sm mb-3 sm:mb-5 flex-grow transition-all duration-300 leading-snug ${
          isExpanded 
            ? 'line-clamp-none' 
            : 'line-clamp-2 group-hover:line-clamp-none'
        }`}>
          {premio.descripcion}
        </p>

        {/* BLOQUE DE FECHAS */}
        <div className="flex flex-col gap-1.5 sm:gap-2 mb-3 sm:mb-5 p-2 sm:p-3.5 lg:p-2.5 xl:p-3.5 bg-white/5 rounded-lg sm:rounded-xl border border-white/10">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[9px] sm:text-xs lg:text-[10px] xl:text-xs text-gray-400 flex items-center gap-1 shrink-0">
              <Clock size={12} className="text-red-400 sm:w-[14px] sm:h-[14px]" /> 
              <span className="hidden sm:inline lg:hidden xl:inline">Cierre ventas:</span>
              <span className="sm:hidden lg:inline xl:hidden">Cierre:</span>
            </span>
            <strong className="text-white text-[9px] sm:text-xs lg:text-[10px] xl:text-xs text-right whitespace-nowrap">
              {premio.eventoCierre 
                ? new Date(premio.eventoCierre).toLocaleString('es-PE', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit', hour12: true }) 
                : 'Por definir'}
            </strong>
          </div>
          <div className="h-px w-full bg-white/5 my-0 sm:my-0.5"></div>
          <div className="flex items-center justify-between gap-1">
            <span className="text-[9px] sm:text-xs lg:text-[10px] xl:text-xs text-gray-400 flex items-center gap-1 shrink-0">
              <Calendar size={12} className="text-[#D4AF37] sm:w-[14px] sm:h-[14px]" /> 
              <span className="hidden sm:inline lg:hidden xl:inline">Sorteo en vivo:</span>
              <span className="sm:hidden lg:inline xl:hidden">Sorteo:</span>
            </span>
            <strong className="text-[#D4AF37] text-[9px] sm:text-xs lg:text-[10px] xl:text-xs text-right whitespace-nowrap">
              {premio.eventoFecha 
                ? new Date(premio.eventoFecha).toLocaleString('es-PE', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit', hour12: true }) 
                : 'Por definir'}
            </strong>
          </div>
        </div>

        {/* PRECIO Y BOTÓN */}
        <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-start sm:items-center lg:items-start xl:items-center justify-between mb-3 sm:mb-6 lg:mb-4 xl:mb-6 gap-2 sm:gap-0">
          <div className="flex flex-row sm:flex-col lg:flex-row xl:flex-col items-center sm:items-start lg:items-center xl:items-start gap-2 sm:gap-0 w-full sm:w-auto lg:w-full xl:w-auto justify-between">
            <span className="text-[9px] sm:text-[10px] text-gray-400 uppercase font-bold tracking-widest">Ticket</span>
            <span className="text-base sm:text-xl lg:text-lg xl:text-xl font-black text-white">S/ {premio.precioTicket}</span>
          </div>
          <div className="hidden sm:block text-right">
             <span className="text-[8px] sm:text-[10px] lg:text-[9px] xl:text-[10px] font-black uppercase border border-[#D4AF37]/30 px-2 py-1 sm:px-3 sm:py-1.5 lg:px-2 lg:py-1 xl:px-3 xl:py-1.5 rounded-full bg-[#D4AF37]/10 text-[#D4AF37] tracking-wider">
               Virtual
             </span>
          </div>
        </div>

        {/* BOTÓN INTELIGENTE */}
        <button 
          onClick={() => onComprar(premio)}
          disabled={ventasCerradas}
          className={`w-full shrink-0 font-extrabold py-2.5 sm:py-3.5 lg:py-2.5 xl:py-3.5 rounded-lg sm:rounded-xl transition-all uppercase tracking-wider text-[11px] sm:text-sm lg:text-xs xl:text-sm ${
            ventasCerradas
              ? 'bg-gray-800 text-gray-500 cursor-not-allowed border border-gray-700'
              : 'bg-[#D4AF37] text-black hover:bg-[#B8860B] hover:shadow-[0_0_20px_rgba(212,175,55,0.4)] active:scale-95'
          }`}
        >
          {ventasCerradas ? 'Ventas Cerradas' : 'Comprar'}
        </button>

      </div> 
    </div> 
  );
}