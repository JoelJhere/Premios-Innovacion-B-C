import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Navigation } from 'swiper/modules';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { API_URL } from '../config/api';
import PrizeCard from '../components/PrizeCard';

import 'swiper/css';
import 'swiper/css/navigation';

export default function Home() {
  const [destacados, setDestacados] = useState([]);
  const [cargando, setCargando] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDestacados = async () => {
      try {
        const res = await fetch(`${API_URL}/productos/destacados`);
        if (!res.ok) throw new Error("Error al cargar destacados");
        const data = await res.json();
        setDestacados(data);
      } catch (error) {
        console.error("Error cargando premios destacados:", error);
      } finally {
        setCargando(false);
      }
    };
    fetchDestacados();
  }, []);


  // 👇 3. Lógica para viajar a premios con el filtro
  const handleParticipar = (eventoId) => {
    navigate('/premios', { state: { eventoSeleccionado: eventoId } });
  };

  const heroImages = ['/fondo1.png', '/Fondo2.png', '/Fondo3.png', '/Fondo4.png'];

  return (
    <div className="bg-[#0A0A0A] overflow-x-hidden flex flex-col">
      
      {/* 1. SECCIÓN HERO (Diseño Elástico Blindado) */}
      <div className="relative w-full min-h-[100svh] lg:min-h-[85vh] h-auto flex items-center justify-center bg-black overflow-hidden pt-32 pb-20 lg:pt-36 lg:pb-24">
        
        {/* Carrusel de Fondo */}
        <div className="absolute inset-0 z-0">
          <Swiper
            modules={[Autoplay, Navigation]}
            autoplay={{ delay: 5000, disableOnInteraction: false }}
            navigation={{ nextEl: '.btn-next', prevEl: '.btn-prev' }}
            loop={true}
            className="h-full w-full"
          >
            {heroImages.map((src, index) => (
              <SwiperSlide key={index}>
                <div className="relative w-full h-full">
                  <img 
                    src={src} 
                    alt={`Fondo Sorteo ${index + 1}`} 
                    className="w-full h-full object-cover object-top opacity-50 md:opacity-60" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A] via-[#0A0A0A]/80 md:via-[#0A0A0A]/60 to-transparent"></div>
                  <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#0A0A0A] to-transparent"></div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
          
          <button className="hidden md:flex btn-prev absolute left-8 top-1/2 -translate-y-1/2 z-20 bg-black/40 hover:bg-[#D4AF37] p-3 rounded-full backdrop-blur-md border border-white/10 text-white hover:text-black transition-all cursor-pointer">
            <ChevronLeft size={32} />
          </button>
          <button className="hidden md:flex btn-next absolute right-8 top-1/2 -translate-y-1/2 z-20 bg-black/40 hover:bg-[#D4AF37] p-3 rounded-full backdrop-blur-md border border-white/10 text-white hover:text-black transition-all cursor-pointer">
            <ChevronRight size={32} />
          </button>
        </div>

        {/* Contenido Hero */}
        <div className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between lg:gap-10 mt-4 md:mt-0">
          
          {/* Lado Izquierdo: Textos */}
          <div className="w-full md:w-[50%] lg:w-[45%] text-center md:text-left opacity-0 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <h1 className="text-4xl sm:text-5xl md:text-5xl lg:text-6xl font-black mb-4 md:mb-6 text-white tracking-tight uppercase leading-tight drop-shadow-2xl mt-4 md:mt-0">
              ¡El boleto a tu <br className="hidden md:block"/>
              <span className="text-[#D4AF37] drop-shadow-[0_0_20px_rgba(212,175,55,0.4)] inline-block mt-1 md:mt-2">nueva vida!</span>
            </h1>
            <p className="text-gray-300 text-sm md:text-lg lg:text-xl mb-8 md:mb-10 font-medium max-w-md mx-auto md:mx-0 leading-relaxed drop-shadow-md px-2 md:px-0">
              Participa hoy y llévate motos, tecnología de primer nivel y dinero en efectivo.
            </p>
            
            <div className="flex justify-center md:justify-start">
              <Link to="/premios" className="bg-gradient-to-r from-[#D4AF37] to-[#B8860B] text-black px-8 md:px-10 py-3.5 md:py-4 rounded-full font-black text-sm md:text-lg shadow-[0_0_30px_rgba(212,175,55,0.3)] hover:shadow-[0_0_40px_rgba(212,175,55,0.5)] hover:-translate-y-1 transition-all text-center inline-block uppercase tracking-wider">
                Ver Premios Disponibles
              </Link>
            </div>
          </div>

          {/* Lado Derecho: Órbita */}
          <div className="w-full md:w-[50%] lg:w-[55%] h-[320px] sm:h-[350px] md:h-[400px] lg:h-[500px] relative mt-12 md:mt-0 flex items-center justify-center opacity-0 animate-fade-in-up scale-[0.70] sm:scale-85 md:scale-100 lg:scale-110 mb-4 md:mb-0" style={{ animationDelay: '0.4s' }}>
            
            <div className="absolute w-40 h-40 bg-[#D4AF37]/20 rounded-full blur-[80px]"></div>

            <div className="relative w-64 h-64 md:w-72 md:h-72 lg:w-80 lg:h-80 rounded-full border border-[#D4AF37]/40 border-dashed animate-[spin_40s_linear_infinite] flex items-center justify-center pointer-events-none">
              
              {[
                { src: '/laptop.png', alt: 'Laptop', pos: '-top-12 lg:-top-16 left-[calc(50%-3rem)] lg:left-[calc(50%-3.5rem)]' },
                { src: '/iphone.png', alt: 'iPhone', pos: 'top-[calc(50%-3rem)] lg:top-[calc(50%-3.5rem)] -right-12 lg:-right-16' },
                { src: '/consola.png', alt: 'Consola', pos: '-bottom-12 lg:-bottom-16 left-[calc(50%-3rem)] lg:left-[calc(50%-3.5rem)]' },
                { src: '/audifonos.png', alt: 'Audífonos', pos: 'top-[calc(50%-3rem)] lg:top-[calc(50%-3.5rem)] -left-12 lg:-left-16' }
              ].map((item, i) => (
                <div key={i} className={`absolute ${item.pos} animate-[spin_40s_linear_infinite_reverse]`}>
                  <div className="relative w-24 h-24 lg:w-28 lg:h-28 rounded-2xl bg-[#111111]/80 backdrop-blur-md border border-white/20 shadow-[0_10px_30px_rgba(0,0,0,0.8)] flex items-center justify-center overflow-hidden">
                    <img src={item.src} alt={item.alt} className="w-full h-full object-contain p-3 drop-shadow-2xl" />
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* 2. SECCIÓN PREMIOS DESTACADOS */}
      <section id="premios" className="py-20 md:py-24 px-4 max-w-7xl mx-auto w-full z-10">
        <div className="flex flex-col md:flex-row justify-between items-center md:items-end mb-10 gap-4 md:gap-6 text-center md:text-left">
          <div>
            <h2 className="text-[#D4AF37] text-xs md:text-sm font-bold tracking-[0.3em] uppercase mb-2">Lo Mejor de la Semana</h2>
            <p className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white">Premios Destacados</p>
          </div>
          <div className="bg-white/5 border border-white/10 px-5 md:px-6 py-2.5 md:py-3 rounded-2xl backdrop-blur-md">
            <p className="text-gray-400 text-xs md:text-sm">Transmisiones 100% en vivo</p>
            <p className="text-[#D4AF37] font-bold text-sm md:text-lg">Sorteos Virtuales</p>
          </div>
        </div>

        {cargando ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#D4AF37]"></div>
          </div>
        ) : destacados.length === 0 ? (
          <div className="text-center py-16 md:py-20 bg-[#111111] border border-white/5 rounded-3xl mx-4 md:mx-0">
            <h3 className="text-lg md:text-xl font-bold text-white">Aún no hay premios destacados</h3>
            <p className="text-gray-500 text-sm md:text-base mt-2">Pronto anunciaremos las sorpresas de esta semana.</p>
          </div>
        ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 md:gap-8">            
            {destacados
              .slice()
              .sort((a, b) => {
                // Ordena de menor a mayor basado en el número que el dueño ponga en Prisma Studio
                const ordenA = a.ordenDestacado || 99;
                const ordenB = b.ordenDestacado || 99;
                return ordenA - ordenB; 
              })
              .map(premio => {
              const premioFormateado = {
                id: premio.id, name: premio.name, nombre: premio.name, description: premio.description,
                descripcion: premio.description, imageUrl: premio.imageUrl, imagen: premio.imageUrl,
                isReferential: premio.isReferential,
                precioTicket: premio.event?.ticketPrice || 0, eventoFecha: premio.event?.drawDate,
                eventoCierre: premio.event?.salesEndDate,
                fechaSorteo: premio.event?.drawDate ? new Date(premio.event.drawDate).toLocaleDateString('es-PE', { day: '2-digit', month: 'short' }).toUpperCase() : '',
                eventoNombre: premio.event?.name, eventoId: premio.event?.id
              };

              return (
                <PrizeCard 
                  key={premioFormateado.id} 
                  premio={premioFormateado} 
                  textoBoton="Ir al Sorteo" // 👇 4. Le pasamos el texto
                  onBotonClick={() => handleParticipar(premioFormateado.eventoId)} // 👇 5. Le pasamos el viaje
                />
              );
            })}
          </div>
        )}
      </section>

    </div>
  );
}