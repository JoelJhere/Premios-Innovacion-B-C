import { Mail, MessageCircle, FileText, BookOpen }
from 'lucide-react';
import { Link } from 'react-router-dom';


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

export default function Footer() {
  const anioActual = new Date().getFullYear();

  return (
    <footer className="bg-[#050505] border-t border-white/10 pt-10 pb-20 mt-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">

        {/*
          En móvil: divide-y separa cada columna con una línea sutil.
          En md+: divide-y-0 elimina todas esas líneas, y el grid
          maneja el espaciado con gap-x. Sin líneas cruzadas en desktop.
        */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-x-8 divide-y divide-white/8 lg:divide-y-0 mb-12">

          {/* COLUMNA 1: Sobre la Empresa */}
          <div className="py-8 lg:py-0 lg:pr-4">
            <h3 className="text-[#D4AF37] font-black text-lg tracking-widest uppercase mb-5">Innovación B&C</h3>
            <p className="text-gray-400 text-sm leading-relaxed mb-4 pr-4">
              Empresa dedicada a brindar oportunidades accesibles a través de sorteos transparentes y confiables.
            </p>
            <p className="text-gray-500 text-xs font-bold">
              Cajamarca, Perú
            </p>
          </div>

          {/* COLUMNA 2: Contacto */}
          <div className="py-8 lg:py-0">
            <h4 className="text-white font-bold uppercase tracking-wider text-sm mb-5">Contáctanos</h4>
            <div className="space-y-4">
              <a href="https://wa.me/51918588556" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-gray-400 hover:text-[#25D366] transition-colors group w-fit">
                <MessageCircle size={20} className="group-hover:scale-110 transition-transform" />
                <span className="text-sm font-medium">+51 918 588 556</span>
              </a>
              <a href="mailto:bcinnovacion1@gmail.com" className="flex items-center gap-3 text-gray-400 hover:text-white transition-colors group w-fit">
                <Mail size={20} className="group-hover:scale-110 transition-transform" />
                <span className="text-sm font-medium break-all">bcinnovacion1@gmail.com</span>
              </a>
            </div>
          </div>

          {/* COLUMNA 3: Legal */}
          <div className="py-8 lg:py-0">
            <h4 className="text-white font-bold uppercase tracking-wider text-sm mb-5">Información Legal</h4>
            <ul className="space-y-4">
              <li>
                <Link to="/terminos" className="flex items-center gap-2 text-gray-400 hover:text-[#D4AF37] transition-colors text-sm font-medium w-fit">
                  <FileText size={18} /> Términos y Condiciones
                </Link>
              </li>
            </ul>
          </div>

          {/* COLUMNA 4: Libro de Reclamaciones */}
          <div className="py-8 lg:py-0">
            <h4 className="text-white font-bold uppercase tracking-wider text-sm mb-5">Atención al Cliente</h4>
            <Link to="/libro-reclamaciones" className="inline-block bg-white p-3 rounded-xl hover:scale-105 transition-all shadow-[0_0_15px_rgba(255,255,255,0.1)] w-48 group">
              <div className="border-b-2 border-black pb-1 mb-2 text-center">
                <span className="text-black font-black text-lg leading-none block">LIBRO DE</span>
                <span className="text-black font-bold text-[11px] leading-none block">RECLAMACIONES</span>
              </div>
              <div className="flex justify-center py-1">
                <BookOpen size={36} className="text-black group-hover:text-[#D4AF37] transition-colors" />
              </div>
            </Link>
          </div>

        </div>

        {/*
          FIX COPYRIGHT: pt-10 en lugar de pt-8, y mt-4 extra
          para que el bloque inferior respire más y no quede apretado.
        */}
        <div className="border-t border-white/10 pt-20 mt-4 flex flex-col md:flex-row justify-between items-center gap-6 pb-4">

          <div className="text-center md:text-left space-y-1">
            <p className="text-gray-400 text-xs font-bold tracking-wider">
              &copy; {anioActual} INNOVACIÓN B&C E.I.R.L.
            </p>
            <p className="text-gray-600 text-[11px] font-medium">
              RUC: 20615915018 - Todos los derechos reservados.
            </p>
          </div>

          <div className="flex items-center gap-6">
            <a href="https://www.facebook.com/share/1DspzwmuLM/" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-[#1877F2] transition-transform hover:scale-110">
              <FacebookIcon size={22} />
            </a>
            <a href="https://www.instagram.com/premios_bc" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-[#E1306C] transition-transform hover:scale-110">
              <InstagramIcon size={22} />
            </a>
            <a href="https://www.tiktok.com/@premios_bc1?_r=1&_t=ZS-96vnJ8OYVmx" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-white transition-transform hover:scale-110">
              <TikTokIcon size={22} />
            </a>
          </div>

        </div>

      </div>
    </footer>
  );
}