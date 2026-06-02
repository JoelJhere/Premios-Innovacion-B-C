import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Ticket, ShieldCheck, Zap, AlertTriangle, KeyRound, Mail, CheckCircle2, User } from 'lucide-react';
import { API_URL } from '../config/api';

export default function IniciarSesion() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState('');
  
  const [showRecuperar, setShowRecuperar] = useState(false);
  const [mensajeRecuperacion, setMensajeRecuperacion] = useState('');

  const [formData, setFormData] = useState({
    nombres: '',
    dni: '',
    celular: '',
    correo: '',
    password: ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === 'nombres' && !/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]*$/.test(value)) return;
    if ((name === 'dni' || name === 'celular') && !/^\d*$/.test(value)) return;
    if (name === 'dni' && value.length > 8) return;
    if (name === 'celular' && value.length > 9) return;
    setFormData({ ...formData, [name]: value });
    setError('');
    setMensajeRecuperacion('');
  };

  const soloNumeros = (e) => {
    if (!/[0-9]/.test(e.key)) e.preventDefault();
  };

  // FUNCIÓN PARA RECUPERAR CONTRASEÑA
  const handleRecuperarPassword = async (e) => {
    e.preventDefault();
    setError('');
    setMensajeRecuperacion('');

    if (!formData.dni.trim() || !formData.correo.trim()) {
      return setError('Por favor, ingresa tu DNI y correo electrónico.');
    }
    if (formData.dni.length !== 8) {
      return setError('El DNI debe tener exactamente 8 dígitos.');
    }

    setProcesando(true);
    try {
      const response = await fetch(`${API_URL}/clientes/recuperar-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ correo: formData.correo, dni: formData.dni })
      });

      const data = await response.json();
      
      if (!response.ok) {
        // Mostramos un mensaje genérico sin importar si falló el correo o el DNI
        throw new Error(data.error || 'Los datos ingresados no coinciden con ninguna cuenta registrada.');
      }

      setMensajeRecuperacion('¡Listo! Te hemos enviado una contraseña temporal a tu correo.');
      setFormData({ ...formData, password: '', dni: '' }); // Limpiamos por seguridad
      
    } catch (err) {
      setError(err.message);
    } finally {
      setProcesando(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (isLogin) {
      if (!formData.correo.trim() || !formData.password.trim()) {
        return setError('Por favor, ingresa tu correo y contraseña.');
      }
    } else {
      if (!formData.nombres.trim() || !formData.dni || !formData.celular || !formData.correo.trim() || !formData.password.trim()) {
        return setError('Por favor, completa todos los campos para registrarte.');
      }
      if (formData.nombres.trim().split(' ').length < 2) {
        return setError('Por favor, ingresa al menos un nombre y un apellido válido.');
      }
      if (formData.dni.length !== 8) {
        return setError('El DNI debe tener exactamente 8 dígitos.');
      }
      if (formData.celular.length !== 9 || !formData.celular.startsWith('9')) {
        return setError('El celular debe tener 9 dígitos y empezar con 9.');
      }
      if (formData.password.length < 6) {
        return setError('La contraseña debe tener al menos 6 caracteres.');
      }
    }

    setProcesando(true);
    try {
      const endpoint = isLogin ? '/clientes/login' : '/clientes/registro';
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Ocurrió un error inesperado.');

      localStorage.setItem('customerToken', data.token);
      localStorage.setItem('customerData', JSON.stringify(data.customer));
      navigate('/mi-cuenta');
    } catch (err) {
      setError(err.message);
    } finally {
      setProcesando(false);
    }
  };

  return (
    <main className="min-h-screen lg:h-screen flex flex-col lg:flex-row bg-[#0A0A0A] lg:overflow-hidden">

      {/* ── LADO IZQUIERDO ── */}
      <div
        className="w-full lg:w-1/2 lg:h-full lg:overflow-y-auto flex flex-col px-4 sm:px-12 md:px-24 opacity-0 animate-fade-in-up [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
        style={{ animationDelay: '0.1s' }}
      >
        <div className="max-w-md w-full mx-auto pt-[88px] lg:pt-[112px] pb-10 flex flex-col">

          <Link to="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-[#D4AF37] transition-colors mb-6 w-fit">
            <ArrowLeft size={20} />
            <span className="font-medium text-sm">Volver al inicio</span>
          </Link>

          {/* VISTA: RECUPERAR CONTRASEÑA */}
          {showRecuperar ? (
            <div className="animate-in fade-in zoom-in-95 duration-300">
              <div className="bg-[#111111] border border-[#D4AF37]/30 p-6 rounded-2xl mb-6 shadow-[0_0_20px_rgba(212,175,55,0.1)] text-center">
                <div className="bg-[#D4AF37]/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border border-[#D4AF37]/20">
                  <KeyRound size={28} className="text-[#D4AF37]" />
                </div>
                <h2 className="text-xl font-extrabold text-white mb-2">Recuperar Contraseña</h2>
                <p className="text-gray-400 text-sm leading-relaxed">
                  Ingresa tu DNI y tu correo electrónico. Si los datos coinciden, te enviaremos una clave temporal de acceso.
                </p>
              </div>

              <form onSubmit={handleRecuperarPassword} className="space-y-4">
                
                {/* CAMPO DNI AÑADIDO */}
                <div>
                  <label className="block text-white text-[11px] font-bold mb-1.5 pl-1">Número de DNI</label>
                  <div className="relative">
                    <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input
                      name="dni" value={formData.dni} onChange={handleInputChange} onKeyPress={soloNumeros}
                      maxLength={8} type="text" inputMode="numeric"
                      className="w-full bg-[#111111] border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white text-sm focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/50 transition-all"
                      placeholder="Ej: 71234567"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-white text-[11px] font-bold mb-1.5 pl-1">Correo electrónico</label>
                  <div className="relative">
                    <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input
                      name="correo" value={formData.correo} onChange={handleInputChange} type="email"
                      className="w-full bg-[#111111] border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white text-sm focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/50 transition-all"
                      placeholder="ejemplo@correo.com"
                    />
                  </div>
                </div>

                {error && (
                  <div className="bg-red-500/10 border border-red-500/20 p-3 rounded-xl flex items-start gap-2 animate-fade-in">
                    <AlertTriangle className="text-red-500 shrink-0 mt-0.5" size={16} />
                    <p className="text-red-500 text-xs font-bold leading-snug">{error}</p>
                  </div>
                )}

                {mensajeRecuperacion && (
                  <div className="bg-green-500/10 border border-green-500/20 p-3 rounded-xl flex items-start gap-2 animate-fade-in">
                    <CheckCircle2 className="text-green-500 shrink-0 mt-0.5" size={16} />
                    <p className="text-green-400 text-xs font-bold leading-snug">{mensajeRecuperacion}</p>
                  </div>
                )}

                <button
                  disabled={procesando}
                  className="w-full bg-gradient-to-r from-[#D4AF37] to-[#B8860B] text-black font-black uppercase tracking-widest py-3.5 rounded-xl text-sm hover:shadow-[0_0_20px_rgba(212,175,55,0.4)] transition-all active:scale-95 disabled:opacity-70 disabled:scale-100 flex justify-center items-center mt-2"
                >
                  {procesando ? <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" /> : 'Enviar Clave Temporal'}
                </button>

                <button
                  type="button"
                  onClick={() => { setShowRecuperar(false); setError(''); setMensajeRecuperacion(''); setFormData({ ...formData, dni: '' })}}
                  className="w-full bg-transparent text-gray-400 font-bold py-3.5 rounded-xl text-sm hover:text-white transition-colors"
                >
                  Cancelar y volver al Login
                </button>
              </form>
            </div>
          ) : (
            
            /* VISTA NORMAL: LOGIN O REGISTRO */
            <div className="animate-in fade-in zoom-in-95 duration-300">
              <div className="flex items-center justify-between mb-8">
                <p className="text-gray-400 text-xs sm:text-sm">
                  {isLogin ? '¿No tienes una cuenta?' : '¿Ya tienes una cuenta?'}
                </p>
                <button
                  onClick={() => {
                    setIsLogin(!isLogin);
                    setError('');
                    setFormData({ nombres: '', dni: '', celular: '', correo: '', password: '' });
                  }}
                  className="bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/30 px-5 py-2 rounded-full text-xs font-bold hover:bg-[#D4AF37] hover:text-[#0A0A0A] transition-colors"
                >
                  {isLogin ? 'Regístrate' : 'Inicia Sesión'}
                </button>
              </div>

              <div className="bg-[#111111] border border-white/5 p-5 rounded-2xl mb-6 flex items-center justify-between shadow-lg">
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-white">
                    {isLogin ? 'Bienvenido de vuelta' : 'Únete a la exclusividad'}
                  </h2>
                  <p className="text-[#D4AF37] text-xs font-medium mt-1">Innovación B&C</p>
                </div>
                <div className="w-12 h-12 relative flex-shrink-0">
                  <img src="/logo.png" alt="Logo mini" className="w-full h-full object-contain drop-shadow-[0_0_10px_rgba(212,175,55,0.3)]" />
                </div>
              </div>

              {!isLogin && (
                <div className="mb-6 bg-[#D4AF37]/5 border border-[#D4AF37]/20 p-4 rounded-2xl hidden sm:block">
                  <h3 className="text-[#D4AF37] text-[11px] font-bold mb-3 uppercase tracking-wider">Beneficios exclusivos</h3>
                  <ul className="space-y-2">
                    <li className="flex items-center gap-2 text-gray-300 text-xs"><Ticket className="text-[#D4AF37] shrink-0" size={14} /><span>Guarda tu <b>historial de tickets</b>.</span></li>
                    <li className="flex items-center gap-2 text-gray-300 text-xs"><Zap className="text-[#D4AF37] shrink-0" size={14} /><span>Autocompletado para <b>compras rápidas</b>.</span></li>
                    <li className="flex items-center gap-2 text-gray-300 text-xs"><ShieldCheck className="text-[#D4AF37] shrink-0" size={14} /><span>Verifica si eres <b>ganador</b>.</span></li>
                  </ul>
                </div>
              )}

              <form className="space-y-4" onSubmit={handleSubmit}>
                {!isLogin && (
                  <>
                    <div>
                      <label className="block text-white text-[11px] font-bold mb-1.5 pl-1">Nombres y Apellidos</label>
                      <input name="nombres" value={formData.nombres} onChange={handleInputChange} type="text" className="w-full bg-[#111111] border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/50 transition-all" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-white text-[11px] font-bold mb-1.5 pl-1">DNI</label>
                        <input name="dni" value={formData.dni} onChange={handleInputChange} onKeyPress={soloNumeros} maxLength={8} type="text" inputMode="numeric" className="w-full bg-[#111111] border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/50 transition-all" />
                      </div>
                      <div>
                        <label className="block text-white text-[11px] font-bold mb-1.5 pl-1">Celular</label>
                        <input name="celular" value={formData.celular} onChange={handleInputChange} onKeyPress={soloNumeros} maxLength={9} type="text" inputMode="numeric" className="w-full bg-[#111111] border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/50 transition-all" />
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-white text-[11px] font-bold mb-1.5 pl-1">Correo electrónico</label>
                  <input name="correo" value={formData.correo} onChange={handleInputChange} type="email" className="w-full bg-[#111111] border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/50 transition-all" />
                </div>

                <div className="relative">
                  <label className="block text-white text-[11px] font-bold mb-1.5 pl-1">Contraseña</label>
                  <input name="password" value={formData.password} onChange={handleInputChange} type={showPassword ? 'text' : 'password'} className="w-full bg-[#111111] border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/50 transition-all pr-12" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-[32px] text-gray-400 hover:text-white transition-colors">
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {error && (
                  <div className="bg-red-500/10 border border-red-500/20 p-3 rounded-xl flex items-start gap-2 animate-fade-in">
                    <AlertTriangle className="text-red-500 shrink-0 mt-0.5" size={16} />
                    <p className="text-red-500 text-xs font-bold leading-snug">{error}</p>
                  </div>
                )}

                {isLogin && (
                  <div className="text-right pt-1 pb-2">
                    <button type="button" onClick={() => setShowRecuperar(true)} className="text-[#D4AF37] text-xs font-medium hover:underline focus:outline-none">
                      ¿Olvidaste tu contraseña?
                    </button>
                  </div>
                )}

                <button disabled={procesando} className="w-full bg-gradient-to-r from-[#D4AF37] to-[#B8860B] text-black font-black uppercase tracking-widest py-3.5 rounded-xl text-sm hover:shadow-[0_0_20px_rgba(212,175,55,0.4)] transition-all active:scale-95 disabled:opacity-70 disabled:scale-100 flex justify-center items-center">
                  {procesando ? <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" /> : isLogin ? 'Ingresar a mi cuenta' : 'Crear mi cuenta'}
                </button>
              </form>
            </div>
          )}

          <div className="h-6 lg:hidden" />
        </div>
      </div>

      {/* ── LADO DERECHO ── */}
      <div className="hidden lg:flex w-1/2 relative bg-[#0a0a0a] items-center justify-center overflow-hidden opacity-0 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
        <img src="https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=2000" alt="Premium Gaming" className="absolute inset-0 w-full h-full object-cover object-center opacity-40 mix-blend-luminosity" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A] via-transparent to-transparent z-10" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-transparent z-10" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0A] via-transparent to-transparent z-10" />
        <div className="relative z-20 flex flex-col items-center justify-center text-center px-12 w-full">
          <h2 className="text-5xl font-extrabold text-white mb-6 uppercase tracking-tight">
            La suerte favorece <br /> a los <span className="text-[#D4AF37] drop-shadow-[0_0_15px_rgba(212,175,55,0.4)]">preparados</span>
          </h2>
          <p className="text-gray-300 text-xl font-medium max-w-md">Sé parte de los eventos presenciales más exclusivos y gana tecnología de primer nivel.</p>
        </div>
      </div>
    </main>
  );
}