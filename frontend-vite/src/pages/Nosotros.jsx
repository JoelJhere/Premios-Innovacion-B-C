import { useState } from 'react';
import { ShieldCheck, Target, Award, AlertCircle, Ticket, Smartphone, Mail, MessageCircle, Info, Check } from 'lucide-react';

// ── ÍCONOS NATIVOS SVG (A prueba de errores de versión) ──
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

export default function Nosotros() {
  const [correoCopiado, setCorreoCopiado] = useState(false);

  const manejarCorreo = (e) => {
    e.preventDefault();
    const email = 'bcinnovacion1@gmail.com';
    const esCelular = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

    if (esCelular) {
      window.location.href = `mailto:${email}`;
    } else {
      navigator.clipboard.writeText(email);
      setCorreoCopiado(true);
      setTimeout(() => setCorreoCopiado(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] pt-28 sm:pt-32 md:pt-36 pb-24 flex flex-col items-center">
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full animate-in fade-in slide-in-from-bottom-4 duration-700">
        
        {/* ── CABECERA Y RESEÑA HISTÓRICA ── */}
        <div className="text-center max-w-3xl mx-auto mb-16 md:mb-20">
          <div className="inline-flex items-center justify-center p-3 bg-[#D4AF37]/10 rounded-2xl mb-4 border border-[#D4AF37]/20">
            <Info className="text-[#D4AF37]" size={28} />
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-white uppercase tracking-widest mb-6">
            Sobre <span className="text-[#D4AF37]">Nosotros</span>
          </h1>
          <p className="text-gray-400 text-sm md:text-base leading-relaxed">
            <strong className="text-white">Innovación B&C</strong> es una empresa dedicada a brindar oportunidades accesibles a través de sorteos transparentes y confiables, permitiendo que más personas puedan participar por premios de gran valor mediante la compra de tickets digitales. Nuestro compromiso es ofrecer procesos seguros, justos y verificables para todos nuestros participantes.
          </p>
        </div>

        {/* ── MISIÓN Y OBJETIVO (Tarjetas) ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16 md:mb-24">
          <div className="bg-[#111] border border-white/10 p-8 rounded-3xl relative overflow-hidden group hover:border-[#D4AF37]/40 transition-all duration-300 shadow-2xl">
            <div className="absolute -right-6 -top-6 text-white/5 group-hover:text-[#D4AF37]/5 transition-colors duration-300">
              <Target size={120} />
            </div>
            <Target className="text-[#D4AF37] mb-6" size={32} />
            <h2 className="text-xl font-black text-white uppercase tracking-wider mb-4">Nuestra Misión</h2>
            <p className="text-gray-400 text-sm md:text-base leading-relaxed relative z-10">
              Generar experiencias emocionantes y accesibles para nuestros clientes, garantizando transparencia, responsabilidad y confianza en cada uno de nuestros sorteos.
            </p>
          </div>

          <div className="bg-[#111] border border-white/10 p-8 rounded-3xl relative overflow-hidden group hover:border-[#D4AF37]/40 transition-all duration-300 shadow-2xl">
            <div className="absolute -right-6 -top-6 text-white/5 group-hover:text-[#D4AF37]/5 transition-colors duration-300">
              <Award size={120} />
            </div>
            <Award className="text-[#D4AF37] mb-6" size={32} />
            <h2 className="text-xl font-black text-white uppercase tracking-wider mb-4">Objetivo Principal</h2>
            <p className="text-gray-400 text-sm md:text-base leading-relaxed relative z-10">
              Brindar a los participantes la oportunidad de acceder a premios atractivos mediante mecanismos de sorteo claros, legales y transparentes, fomentando la participación responsable y la confianza de nuestros clientes.
            </p>
          </div>
        </div>

        {/* ── REGLAS DEL SORTEO ── */}
        <div className="max-w-4xl mx-auto mb-16 md:mb-24">
          <h2 className="text-2xl md:text-3xl font-black text-center text-white uppercase tracking-wider mb-10">
            Reglas del Sorteo
          </h2>

          <div className="space-y-4">
            <div className="bg-[#111] border border-white/5 p-6 md:p-8 rounded-2xl flex flex-col md:flex-row gap-6 items-start hover:bg-[#151515] transition-colors">
              <div className="bg-blue-500/10 p-4 rounded-2xl shrink-0">
                <ShieldCheck className="text-blue-400" size={28} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white uppercase tracking-wide mb-3">Requisitos para participar</h3>
                <ul className="text-gray-400 text-sm space-y-2 list-disc list-inside ml-4">
                  <li>Ser mayor de 18 años.</li>
                  <li>Contar con Documento Nacional de Identidad (DNI) peruano vigente (Requisito indispensable para validación de Yape).</li>
                  <li>Haber realizado el pago correspondiente del ticket.</li>
                  <li>Aceptar los términos y condiciones del sorteo.</li>
                  <li>Proporcionar datos reales y verificables al momento de la compra.</li>
                </ul>
              </div>
            </div>

            <div className="bg-[#111] border border-white/5 p-6 md:p-8 rounded-2xl flex flex-col md:flex-row gap-6 items-start hover:bg-[#151515] transition-colors">
              <div className="bg-green-500/10 p-4 rounded-2xl shrink-0">
                <Smartphone className="text-green-400" size={28} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white uppercase tracking-wide mb-3">Transparencia del Sorteo</h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  Los sorteos se realizarán de manera pública y transparente, mediante transmisión en vivo a través de nuestras redes sociales oficiales. La fecha, hora y lugar del sorteo serán anunciados previamente para garantizar la participación y supervisión de todos los interesados.
                </p>
              </div>
            </div>

            <div className="bg-[#111] border border-white/5 p-6 md:p-8 rounded-2xl flex flex-col md:flex-row gap-6 items-start hover:bg-[#151515] transition-colors">
              <div className="bg-yellow-500/10 p-4 rounded-2xl shrink-0">
                <AlertCircle className="text-yellow-500" size={28} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white uppercase tracking-wide mb-3">Si el ganador no está presente</h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  La presencia del ganador no es obligatoria. El ganador será contactado mediante los datos registrados al momento de la compra. En caso de no poder establecer contacto o no reclamar el premio dentro de los 30 días calendario posteriores al sorteo, la empresa se reserva el derecho de realizar un nuevo sorteo o aplicar las condiciones establecidas en los términos y condiciones.
                </p>
              </div>
            </div>

            <div className="bg-[#111] border border-white/5 p-6 md:p-8 rounded-2xl flex flex-col md:flex-row gap-6 items-start hover:bg-[#151515] transition-colors">
              <div className="bg-purple-500/10 p-4 rounded-2xl shrink-0">
                <Ticket className="text-purple-400" size={28} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white uppercase tracking-wide mb-3">Límite de Tickets</h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  No existe límite de compra de tickets por participante, salvo indicación contraria en las bases específicas del sorteo. ¡A más tickets, más oportunidades de ganar!
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ── SECCIÓN: REDES SOCIALES ── */}
<div className="max-w-4xl mx-auto text-center mb-16 md:mb-24 pt-10 border-t border-white/10">
  <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-wider mb-4">Únete a nuestra comunidad</h2>
  <p className="text-gray-400 text-sm md:text-base mb-10 max-w-2xl mx-auto">
    Síguenos en nuestras redes oficiales para ver los sorteos en vivo, conocer a los ganadores y enterarte de nuestros próximos grandes premios.
  </p>
  
  {/* Agregamos isolation + will-change al contenedor */}
  <div
    className="flex flex-wrap justify-center gap-8 md:gap-16"
    style={{ isolation: 'isolate', transform: 'translateZ(0)' }}
  >
    <a href="https://www.facebook.com/share/1DspzwmuLM/" target="_blank" rel="noopener noreferrer"
      className="flex flex-col items-center gap-3 group"
      style={{ willChange: 'transform', transform: 'translateZ(0)' }}  // ← fix
    >
      <div className="bg-[#1877F2]/10 p-5 rounded-3xl border border-[#1877F2]/30 group-hover:bg-[#1877F2] transition-all duration-300 shadow-[0_0_15px_rgba(24,119,242,0.1)] group-hover:shadow-[0_0_25px_rgba(24,119,242,0.5)] group-hover:-translate-y-2"
        style={{ transform: 'translateZ(0)', willChange: 'transform' }}  // ← fix
      >
        <FacebookIcon className="text-[#1877F2] group-hover:text-white transition-colors duration-300" size={36} />
      </div>
      <span className="text-gray-400 font-bold text-sm tracking-wide group-hover:text-white transition-colors">Facebook</span>
    </a>

    <a href="https://www.instagram.com/premios_bc" target="_blank" rel="noopener noreferrer"
      className="flex flex-col items-center gap-3 group"
      style={{ willChange: 'transform', transform: 'translateZ(0)' }}  // ← fix
    >
      <div className="bg-[#E1306C]/10 p-5 rounded-3xl border border-[#E1306C]/30 group-hover:bg-gradient-to-tr group-hover:from-[#F56040] group-hover:to-[#833AB4] transition-all duration-300 shadow-[0_0_15px_rgba(225,48,108,0.1)] group-hover:shadow-[0_0_25px_rgba(225,48,108,0.5)] group-hover:-translate-y-2"
        style={{ transform: 'translateZ(0)', willChange: 'transform' }}  // ← fix
      >
        <InstagramIcon className="text-[#E1306C] group-hover:text-white transition-colors duration-300" size={36} />
      </div>
      <span className="text-gray-400 font-bold text-sm tracking-wide group-hover:text-white transition-colors">Instagram</span>
    </a>

    <a href="https://www.tiktok.com/@premios_bc1?_r=1&_t=ZS-96vnJ8OYVmx" target="_blank" rel="noopener noreferrer"
      className="flex flex-col items-center gap-3 group"
      style={{ willChange: 'transform', transform: 'translateZ(0)' }}  // ← fix
    >
      <div className="bg-white/5 p-5 rounded-3xl border border-white/20 group-hover:bg-white transition-all duration-300 shadow-[0_0_15px_rgba(255,255,255,0.05)] group-hover:shadow-[0_0_25px_rgba(255,255,255,0.3)] group-hover:-translate-y-2"
        style={{ transform: 'translateZ(0)', willChange: 'transform' }}  // ← fix
      >
        <TikTokIcon className="text-white group-hover:text-black transition-colors duration-300" size={36} />
      </div>
      <span className="text-gray-400 font-bold text-sm tracking-wide group-hover:text-white transition-colors">TikTok</span>
    </a>
  </div>
</div>

        {/* ── SECCIÓN DE CONTACTO DIRECTO ── */}
        <div className="max-w-3xl mx-auto text-center border-t border-white/10 pt-16">
          <h2 className="text-2xl font-black text-white uppercase tracking-wider mb-4">¿Tienes alguna duda?</h2>
          <p className="text-gray-400 text-sm mb-10">Nuestro equipo de soporte está listo para ayudarte en cualquier momento.</p>
          
          <div className="flex flex-col sm:flex-row justify-center gap-4 sm:gap-6">
            <a 
              href="https://wa.me/51918588556" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-3 bg-[#25D366] hover:bg-[#1EBE57] text-white font-black py-4 px-8 rounded-2xl transition-all hover:scale-105 shadow-[0_0_20px_rgba(37,211,102,0.3)] w-full sm:w-auto"
            >
              <MessageCircle size={24} />
              Escríbenos al WhatsApp
            </a>

            <button 
              onClick={manejarCorreo}
              className={`flex items-center justify-center gap-3 font-black py-4 px-8 rounded-2xl border transition-all w-full sm:w-auto ${
                correoCopiado 
                  ? 'bg-green-500/20 text-green-500 border-green-500/50 scale-105' 
                  : 'bg-[#111] hover:bg-white/10 text-white border-white/10 hover:border-white/30 hover:scale-105'
              }`}
            >
              {correoCopiado ? <Check size={24} /> : <Mail size={24} />}
              {correoCopiado ? '¡Correo Copiado!' : 'bcinnovacion1@gmail.com'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}