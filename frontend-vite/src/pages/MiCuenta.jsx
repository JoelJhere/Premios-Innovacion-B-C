import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Ticket, User, Zap, Award, Calendar, LogOut, Lock, X, Eye, EyeOff, CheckCircle2, AlertTriangle, Filter } from 'lucide-react';
import { API_URL } from '../config/api';

export default function MiCuenta() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);
  const [misTickets, setMisTickets] = useState([]);
  const [cargando, setCargando] = useState(true);
  
  // PAGINACIÓN Y FILTROS
  const [ticketsVisibles, setTicketsVisibles] = useState(10);
  const [ocultarFinalizados, setOcultarFinalizados] = useState(false);

  // MODAL DE CONTRASEÑA
  const [modalPassword, setModalPassword] = useState(false);
  const [passData, setPassData] = useState({ actual: '', nueva: '', confirmar: '' });
  const [showPass, setShowPass] = useState({ actual: false, nueva: false, confirmar: false });
  const [passStatus, setPassStatus] = useState({ loading: false, error: '', success: '' });

  const handleLogout = () => {
    localStorage.removeItem('customerToken');
    localStorage.removeItem('customerData');
    window.location.href = '/'; 
  };

  useEffect(() => {
    const fetchPerfil = async () => {
      const token = localStorage.getItem('customerToken');
      if (!token) {
        handleLogout();
        return;
      }

      try {
        const response = await fetch(`${API_URL}/clientes/perfil`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!response.ok) throw new Error('Sesión inválida');
        const data = await response.json();
        
        setUsuario(data);
        
        let ticketsList = [];
        if (data && Array.isArray(data.orders)) {
          data.orders.forEach(order => {
            if (order && Array.isArray(order.tickets)) {
              order.tickets.forEach(ticket => {
                ticketsList.push({
                  id: ticket?.ticketCode || 'N/A',
                  premio: order.event?.name || 'Sorteo Especial',
                  fechaSorteo: order.event?.drawDate 
                    ? new Date(order.event.drawDate).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }) 
                    : 'Fecha por definir',
                  // 👇 LOGICA DE ETIQUETAS MEJORADA
                  estado: ticket?.isWinner ? 'Ganador' : (order.event?.isActive ? 'Pendiente' : 'Finalizado'),
                  eventoActivo: order.event?.isActive
                });
              });
            }
          });
        }
        setMisTickets(ticketsList);

      } catch (error) {
        console.error("Error cargando el perfil:", error);
        handleLogout();
      } finally {
        setCargando(false);
      }
    };

    fetchPerfil();
  }, [navigate]);

  const handleCambiarPassword = async (e) => {
    e.preventDefault();
    setPassStatus({ loading: false, error: '', success: '' });

    if (!passData.actual || !passData.nueva || !passData.confirmar) {
      return setPassStatus({ ...passStatus, error: 'Completa todos los campos.' });
    }
    if (passData.nueva.length < 6) {
      return setPassStatus({ ...passStatus, error: 'La nueva contraseña debe tener al menos 6 caracteres.' });
    }
    if (passData.nueva !== passData.confirmar) {
      return setPassStatus({ ...passStatus, error: 'Las contraseñas nuevas no coinciden.' });
    }

    setPassStatus({ ...passStatus, loading: true });
    try {
      const token = localStorage.getItem('customerToken');
      const response = await fetch(`${API_URL}/clientes/cambiar-password`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          passwordActual: passData.actual,
          passwordNueva: passData.nueva
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Error al cambiar contraseña');

      setPassStatus({ loading: false, error: '', success: '¡Contraseña actualizada con éxito!' });
      setPassData({ actual: '', nueva: '', confirmar: '' });
      
      setTimeout(() => {
        setModalPassword(false);
        setPassStatus({ loading: false, error: '', success: '' });
      }, 2000);

    } catch (error) {
      setPassStatus({ loading: false, error: error.message, success: '' });
    }
  };

  if (cargando) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#D4AF37]/30 border-t-[#D4AF37] rounded-full animate-spin"></div>
      </div>
    );
  }

  const tieneGanadorActivo = Array.isArray(misTickets) && misTickets.some(t => t.estado === 'Ganador' && t.eventoActivo);

  // 👇 MAGIA DE FILTRADO Y PAGINACIÓN
  const ticketsFiltrados = ocultarFinalizados 
    ? misTickets.filter(t => t.estado !== 'Finalizado') // Oculta finalizados, pero deja los ganadores y pendientes
    : misTickets;

  const ticketsMostrados = ticketsFiltrados.slice(0, ticketsVisibles);
  const hayMasTickets = ticketsVisibles < ticketsFiltrados.length;

  return (
    <div className="min-h-screen bg-[#0A0A0A] pb-20 px-4 sm:px-6 pt-24 sm:pt-28 md:pt-36">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* COLUMNA IZQUIERDA */}
        <div className="space-y-6 lg:col-span-1">
          
          <div className="bg-[#111111] border border-white/5 rounded-3xl p-6 shadow-xl text-center relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-[#D4AF37] to-[#B8860B]"></div>
            
            <div className="w-20 h-20 bg-[#D4AF37]/10 border-2 border-[#D4AF37] rounded-full flex items-center justify-center mx-auto mb-4 mt-2 shadow-[0_0_15px_rgba(212,175,55,0.3)]">
              <User size={40} className="text-[#D4AF37]" />
            </div>
            
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">{usuario?.fullName || 'Usuario Invitado'}</h2>
            <p className="text-gray-400 text-sm mt-1">{usuario?.email || 'Sin correo'}</p>
            
            <div className="mt-6 pt-6 border-t border-white/5 flex justify-around text-center">
              <div>
                <span className="text-xs text-gray-500 uppercase font-bold tracking-wider">DNI</span>
                <p className="text-white font-bold mt-0.5">{usuario?.dni || '---'}</p>
              </div>
              <div className="border-l border-white/5 h-10"></div>
              <div>
                <span className="text-xs text-gray-500 uppercase font-bold tracking-wider">Tickets</span>
                <p className="text-[#D4AF37] font-bold mt-0.5">{misTickets.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-[#111111] border border-white/5 rounded-3xl p-6 shadow-xl hidden sm:block">
            <div className="flex items-center gap-3 mb-4">
              <Zap className="text-[#D4AF37]" size={22} />
              <h3 className="text-lg font-bold text-white">Caja Rápida Activa</h3>
            </div>
            <p className="text-gray-400 text-sm mb-4">
              Al comprar boletos presencialmente, menciona tu DNI para autocompletar tus datos y agilizar tu registro en el sistema.
            </p>
            <div className="space-y-3 bg-white/5 p-4 rounded-xl border border-white/5">
              <div>
                <span className="text-[10px] text-gray-500 uppercase font-bold block">Celular enlazado</span>
                <span className="text-white text-sm font-medium">{usuario?.phone || 'No registrado'}</span>
              </div>
            </div>
          </div>

          {/* MENÚ DE ACCIONES */}
          <div className="flex flex-col gap-3">
            <button
              onClick={() => setModalPassword(true)}
              className="w-full bg-[#161616] border border-white/10 hover:border-[#D4AF37]/50 text-white font-bold py-3.5 rounded-2xl transition-all flex items-center justify-center gap-2 shadow-md hover:bg-[#1a1a1a]"
            >
              <Lock size={18} className="text-[#D4AF37]" />
              Cambiar Contraseña
            </button>

            <button
              onClick={handleLogout}
              className="w-full bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white font-bold py-3.5 rounded-2xl transition-all flex items-center justify-center gap-2 shadow-md"
            >
              <LogOut size={18} />
              Cerrar Sesión
            </button>
          </div>
        </div>

        {/* COLUMNA DERECHA */}
        <div className="lg:col-span-2 space-y-6">
          
          {tieneGanadorActivo && (
            <div className="bg-gradient-to-r from-[#B8860B]/20 via-[#D4AF37]/10 to-transparent border-2 border-[#D4AF37] p-6 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-[0_0_30px_rgba(212,175,55,0.15)] animate-in slide-in-from-top-4">
              <div className="flex items-center gap-4 text-center sm:text-left">
                <div className="p-3 bg-[#D4AF37] text-black rounded-2xl shrink-0">
                  <Award size={28} />
                </div>
                <div>
                  <h3 className="text-xl font-black text-white uppercase tracking-wide">¡Felicidades, eres Ganador!</h3>
                  <p className="text-gray-300 text-sm mt-0.5">Acércate al local con tu DNI para reclamar tu premio.</p>
                </div>
              </div>
            </div>
          )}

          <div className="bg-[#111111] border border-white/5 rounded-3xl p-5 sm:p-8 shadow-xl">
            
            {/* CABECERA CON FILTRO */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <div className="flex items-center gap-3">
                <Ticket className="text-[#D4AF37]" size={24} />
                <h2 className="text-xl sm:text-2xl font-extrabold text-white">Mis Boletos Digitales</h2>
              </div>
              
              {/* BOTÓN OCULTAR FINALIZADOS */}
              {misTickets.some(t => t.estado === 'Finalizado') && (
                <button
                  onClick={() => {
                    setOcultarFinalizados(!ocultarFinalizados);
                    setTicketsVisibles(10); // Reseteamos la paginación al filtrar
                  }}
                  className={`flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-full border transition-all ${
                    ocultarFinalizados
                      ? 'bg-[#D4AF37]/10 border-[#D4AF37]/30 text-[#D4AF37]'
                      : 'bg-white/5 border-white/10 text-gray-400 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Filter size={14} />
                  {ocultarFinalizados ? 'Mostrando Activos' : 'Ocultar Finalizados'}
                </button>
              )}
            </div>

            {ticketsFiltrados.length === 0 ? (
              <div className="text-center py-10 bg-white/5 rounded-2xl border border-white/5">
                <p className="text-gray-400">No hay tickets para mostrar en esta vista.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {ticketsMostrados.map((ticket, index) => (
                  <div
                    key={index}
                    className="bg-[#161616] border border-white/5 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 hover:border-white/10 transition-colors animate-fade-in-up"
                    style={{ animationDelay: `${(index % 10) * 0.05}s` }}
                  >
                    <div className="flex items-center gap-4 w-full sm:w-auto text-center sm:text-left">
                      <div className="w-12 h-12 rounded-xl bg-black border border-white/10 shrink-0 flex items-center justify-center">
                        <Ticket size={24} className="text-gray-500"/>
                      </div>
                      <div>
                        <h4 className="text-white font-bold sm:text-lg">{ticket.premio}</h4>
                        <div className="flex items-center justify-center sm:justify-start gap-1.5 text-gray-500 text-[11px] sm:text-xs mt-0.5 uppercase tracking-wider">
                          <Calendar size={12} /> Sorteo: {ticket.fechaSorteo}
                        </div>
                      </div>
                    </div>

                    <div className="bg-[#0A0A0A] border border-[#D4AF37]/20 px-5 py-2.5 rounded-xl flex items-center gap-3 w-full sm:w-auto justify-center">
                      <span className="text-[#D4AF37] font-mono font-black text-lg tracking-widest">{ticket.id}</span>
                    </div>

                    <div className="w-full sm:w-auto text-center">
                      <span className={`inline-block w-full sm:w-auto px-4 py-1.5 rounded-full text-[10px] sm:text-xs font-black uppercase tracking-wider ${
                        ticket.estado === 'Ganador'
                          ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                          : ticket.estado === 'Finalizado'
                          ? 'bg-gray-500/10 text-gray-500 border border-gray-500/20' // GRIS APAGADO
                          : 'bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20' // DORADO PENDIENTE
                      }`}>
                        {ticket.estado}
                      </span>
                    </div>
                  </div>
                ))}

                {/* BOTÓN CARGAR MÁS TICKETS */}
                {hayMasTickets && (
                  <button
                    onClick={() => setTicketsVisibles(prev => prev + 10)}
                    className="w-full mt-6 bg-transparent border border-[#D4AF37]/30 text-[#D4AF37] hover:bg-[#D4AF37]/10 font-bold py-3.5 rounded-xl transition-colors text-sm"
                  >
                    Mostrar más tickets antiguos ({ticketsFiltrados.length - ticketsVisibles} ocultos)
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* MODAL CAMBIAR CONTRASEÑA */}
      {modalPassword && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <div className="bg-[#111] border border-white/10 rounded-3xl p-6 md:p-8 w-full max-w-md relative shadow-2xl animate-in zoom-in-95 duration-200">
            <button
              onClick={() => { setModalPassword(false); setPassStatus({ loading: false, error: '', success: '' }); }}
              className="absolute top-5 right-5 text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 p-1.5 rounded-full transition-colors"
            >
              <X size={20} />
            </button>
            
            <h2 className="text-xl font-black text-white uppercase mb-6 flex items-center gap-2 pr-8">
              <Lock className="text-[#D4AF37] shrink-0" /> Seguridad
            </h2>
            
            <form onSubmit={handleCambiarPassword} className="space-y-4">
              
              <div className="relative">
                <label className="block text-white text-[11px] font-bold mb-1.5 pl-1">Contraseña Actual (o Clave Temporal)</label>
                <input
                  type={showPass.actual ? 'text' : 'password'} required
                  value={passData.actual} onChange={(e) => setPassData({...passData, actual: e.target.value})}
                  className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#D4AF37] pr-12 transition-all"
                />
                <button type="button" onClick={() => setShowPass({...showPass, actual: !showPass.actual})} className="absolute right-4 top-[32px] text-gray-500 hover:text-white">
                  {showPass.actual ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <div className="relative">
                <label className="block text-white text-[11px] font-bold mb-1.5 pl-1">Nueva Contraseña</label>
                <input
                  type={showPass.nueva ? 'text' : 'password'} required
                  value={passData.nueva} onChange={(e) => setPassData({...passData, nueva: e.target.value})}
                  className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#D4AF37] pr-12 transition-all"
                />
                <button type="button" onClick={() => setShowPass({...showPass, nueva: !showPass.nueva})} className="absolute right-4 top-[32px] text-gray-500 hover:text-white">
                  {showPass.nueva ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <div className="relative">
                <label className="block text-white text-[11px] font-bold mb-1.5 pl-1">Confirmar Nueva Contraseña</label>
                <input
                  type={showPass.confirmar ? 'text' : 'password'} required
                  value={passData.confirmar} onChange={(e) => setPassData({...passData, confirmar: e.target.value})}
                  className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#D4AF37] pr-12 transition-all"
                />
                <button type="button" onClick={() => setShowPass({...showPass, confirmar: !showPass.confirmar})} className="absolute right-4 top-[32px] text-gray-500 hover:text-white">
                  {showPass.confirmar ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {passStatus.error && (
                <div className="bg-red-500/10 border border-red-500/20 p-3 rounded-xl flex items-start gap-2">
                  <AlertTriangle className="text-red-500 shrink-0 mt-0.5" size={16} />
                  <p className="text-red-500 text-xs font-bold leading-snug">{passStatus.error}</p>
                </div>
              )}
              {passStatus.success && (
                <div className="bg-green-500/10 border border-green-500/20 p-3 rounded-xl flex items-start gap-2">
                  <CheckCircle2 className="text-green-500 shrink-0 mt-0.5" size={16} />
                  <p className="text-green-400 text-xs font-bold leading-snug">{passStatus.success}</p>
                </div>
              )}

              <button
                type="submit" disabled={passStatus.loading || passStatus.success}
                className="w-full bg-[#D4AF37] text-black font-black uppercase tracking-widest py-3.5 rounded-xl text-sm hover:shadow-[0_0_20px_rgba(212,175,55,0.4)] transition-all active:scale-95 disabled:opacity-70 mt-6 flex justify-center"
              >
                {passStatus.loading ? <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" /> : 'Actualizar Contraseña'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}