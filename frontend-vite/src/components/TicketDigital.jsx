import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, CheckCircle2, Loader2, MapPin, AlertCircle } from 'lucide-react';
import html2canvas from 'html2canvas';

export default function TicketDigital({ isOpen, onClose, ticketData }) {
  const ticketRef = useRef(null);
  const [descargando, setDescargando] = useState(false);

  if (!ticketData || ticketData.length === 0) return null;

  const handleDownload = async () => {
    if (!ticketRef.current) return;
    setDescargando(true);
    
    try {
      const canvas = await html2canvas(ticketRef.current, {
        backgroundColor: '#0a0a0a',
        scale: 2,
        useCORS: true
      });
      
      const image = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = image;
      link.download = `Tickets_Sorteo.png`;
      link.click();
    } catch (error) {
      console.error("Error al generar la imagen", error);
    } finally {
      setDescargando(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-start justify-center p-4 sm:p-6 bg-black/90 backdrop-blur-md overflow-y-auto custom-scrollbar">
          
          <div className="w-full max-w-sm relative py-12">
            
            <button onClick={onClose} className="fixed top-6 right-6 text-gray-400 hover:text-white transition-colors z-50 bg-black/50 p-2 rounded-full">
              <X size={28} />
            </button>

            <div ref={ticketRef} className="p-4 bg-[#0A0A0A] rounded-3xl">
              
              <div className="text-center mb-6">
                <div className="mx-auto bg-green-500/20 text-green-400 w-16 h-16 rounded-full flex items-center justify-center mb-3 shadow-[0_0_30px_rgba(34,197,94,0.3)]">
                  <CheckCircle2 size={32} />
                </div>
                <h2 className="text-2xl font-black text-white uppercase tracking-widest">Tus Tickets</h2>
                <p className="text-gray-400 text-sm mt-1">Sorteo Oficial Autorizado</p>
              </div>

              {ticketData.map((ticket, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-[#111111] rounded-2xl overflow-hidden shadow-2xl border border-[#D4AF37]/30 mb-6"
                >
                  <div className="p-5 bg-gradient-to-b from-[#D4AF37]/10 to-transparent text-center relative">
                    <span className="text-[10px] text-[#D4AF37] uppercase font-black tracking-[0.3em]">
                      N° DE TICKET OFICIAL
                    </span>
                    <h3 className="text-5xl font-black text-white mt-2 mb-1">
                      {ticket.ticketCode || ticket.codigo}
                    </h3>
                  </div>

                  <div className="w-full border-t-2 border-dashed border-white/20 relative"></div>

                  <div className="p-6 bg-[#161616]">
                    <div className="flex flex-col items-center justify-center mb-6">
                      <div className="bg-white p-2 rounded-xl shadow-lg mb-4">
                        <img 
                          crossOrigin="anonymous" 
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${ticket.securityHash || ticket.hash}`} 
                          alt="QR Code Seguridad" 
                          className="w-32 h-32"
                        />
                      </div>
                      <span className="text-gray-500 font-mono text-xs uppercase text-center break-all w-full">
                        Hash: {ticket.securityHash || ticket.hash}
                      </span>
                    </div>

                    <div className="space-y-3 text-sm mb-6">
                      <div className="flex justify-between border-b border-white/5 pb-2 gap-4">
                        <span className="text-gray-500 font-medium shrink-0">Titular:</span>
                        <span className="text-white font-bold text-right uppercase truncate">{ticket.nombres}</span>
                      </div>
                      <div className="flex justify-between border-b border-white/5 pb-2">
                        <span className="text-gray-500 font-medium">DNI:</span>
                        <span className="text-white font-bold">{ticket.dni}</span>
                      </div>
                    </div>

                    <div className="bg-[#D4AF37]/10 rounded-xl p-4 border border-[#D4AF37]/20">
                      <div className="flex items-start gap-2 mb-2">
                        <MapPin size={16} className="text-[#D4AF37] mt-0.5 shrink-0" />
                        <p className="text-xs text-gray-300">
                          <span className="font-bold text-[#D4AF37] block">Transmisión en Vivo:</span>
                          Avisos vía Facebook Live / TikTok Oficial.
                        </p>
                      </div>
                      <div className="flex items-start gap-2">
                        <AlertCircle size={16} className="text-[#D4AF37] mt-0.5 shrink-0" />
                        <p className="text-[10px] text-gray-400 leading-tight">
                          Este código QR es su comprobante oficial. De resultar ganador, será escaneado para validar su identidad y entregarle el premio.
                        </p>
                      </div>
                    </div>

                  </div>
                </motion.div>
              ))}
            </div> 

            <button 
              onClick={handleDownload}
              disabled={descargando}
              className="w-full mt-4 bg-gradient-to-r from-[#D4AF37] to-[#B8860B] hover:shadow-[0_0_20px_rgba(212,175,55,0.4)] text-black font-extrabold py-4 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {descargando ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  Generando imagen...
                </>
              ) : (
                <>
                  <Download size={20} />
                  Descargar Imagen
                </>
              )}
            </button>

          </div>
        </div>
      )}
    </AnimatePresence>
  );
}