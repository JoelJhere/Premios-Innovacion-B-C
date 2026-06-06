import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, QrCode, Minus, Plus, Clock, AlertTriangle, FileText, CheckCircle2, ArrowLeft, Copy, Check } from 'lucide-react';
import { API_URL } from '../config/api';

export default function PaymentModal({ isOpen, onClose, premio, onForceOpen }) {
  const [paso, setPaso] = useState(1); 
  const [cantidad, setCantidad] = useState(1);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({ nombres: '', dni: '', celular: '', correo: '', operacion: '' });
  const [procesando, setProcesando] = useState(false);
  const [aceptaTerminos, setAceptaTerminos] = useState(false);
  const [numeroCopiado, setNumeroCopiado] = useState(false);

  const scrollContainerRef = useRef(null);
  const isMobile = typeof window !== 'undefined' ? /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) : false;

  const NUMERO_YAPE = "918588556";

  const cerrarManualmente = () => {
    localStorage.removeItem('compraPendiente');
    onClose();
  };

  //Guardar estado de compra en localStorage para evitar pérdidas por recarga o cierre accidental
  const guardarEstadoCompra = (nuevosDatos, nuevoPaso, nuevaCantidad) => {
    if (!premio) return; // Solo guardamos si hay un premio seleccionado
    const estadoAguardar = {
      formData: nuevosDatos || formData,
      paso: nuevoPaso || paso,
      cantidad: nuevaCantidad || cantidad,
      eventoId: premio.eventoId,
      nombrePremio: premio.nombre,
      precioTicket: premio.precioTicket,
      timestamp: Date.now() // Guardamos la hora para que no se quede pegado por meses
    };
    localStorage.setItem('compraPendiente', JSON.stringify(estadoAguardar));
  };

  // Guardado automático anti-recargas
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === 'nombres' && !/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]*$/.test(value)) return;
    if ((name === 'dni' || name === 'celular') && !/^\d*$/.test(value)) return;
    if (name === 'dni' && value.length > 8) return;
    if (name === 'celular' && value.length > 9) return;
    
    const finalValue = name === 'operacion' ? value.toUpperCase() : value;
    const newData = { ...formData, [name]: finalValue };

    setFormData(newData);

    guardarEstadoCompra(newData, paso, cantidad);
  };
  
  const soloNumeros = (e) => {
    if (!/[0-9]/.test(e.key)) e.preventDefault();
  };

  const copiarNumero = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(NUMERO_YAPE);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = NUMERO_YAPE;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand("copy");
        textArea.remove();
      }
      setNumeroCopiado(true);
      setTimeout(() => setNumeroCopiado(false), 2000);
    } catch (err) {
      console.error("Error al copiar", err);
    }
  };

  const irAPasoPago = () => {
    if (!formData.nombres.trim() || !formData.dni || !formData.celular || !formData.correo.trim()) {    
      setError('Por favor, completa todos tus datos personales.'); return;
    }
    if (formData.nombres.trim().split(' ').length < 2) {
      setError('Ingresa al menos un nombre y un apellido.'); return;
    }
    if (formData.dni.length !== 8) {
      setError('El DNI debe tener exactamente 8 dígitos.'); return;
    }
    if (formData.celular.length !== 9 || !formData.celular.startsWith('9')) {
      setError('El celular debe tener 9 dígitos y empezar con 9.'); return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.correo)) {
      setError('Ingresa un correo electrónico válido.'); return;
    }
    setError('');
    setPaso(2);
    guardarEstadoCompra(formData, 2, cantidad);
  };

  const validarYConfirmar = () => {
    if (!aceptaTerminos) {
      setError('Debes aceptar los Términos y Condiciones para participar.'); return;
    }
    if (formData.operacion.length < 6) {
      setError('El N° de Operación es muy corto. Verifica tu comprobante.'); return;
    }
    setError('');
    setPaso(3);
    guardarEstadoCompra(formData, 3, cantidad);
  };

  const ejecutarCompraFinal = async () => {
    setProcesando(true);
    try {
      const response = await fetch(`${API_URL}/ordenes/comprar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: premio.eventoId,
          quantity: cantidad,
          yapeTxId: formData.operacion,
          customerData: {
            dni: formData.dni,
            fullName: formData.nombres.trim(),
            phone: formData.celular,
            email: formData.correo.trim()
          }
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Error al procesar la compra');
      setPaso(4);
      localStorage.removeItem('compraPendiente');

    } catch (err) {
      setError(err.message);
      setPaso(3); 
    } finally {
      setProcesando(false);
    }
  };

  useEffect(() => {
    const savedDataStr = localStorage.getItem('compraPendiente');
    if (savedDataStr && !isOpen) {
      try {
        const savedData = JSON.parse(savedDataStr);
        // Si la compra pendiente tiene menos de 30 minutos (1800000 ms), forzamos abrir el modal
        if (Date.now() - savedData.timestamp < 1800000) {
           if (onForceOpen) {
               // Armamos el objeto de premio falso que necesita Premios.jsx
               const premioRestaurado = {
                   eventoId: savedData.eventoId,
                   precioTicket: savedData.precioTicket,
                   nombre: savedData.nombrePremio
               };
               onForceOpen(premioRestaurado); // Le decimos a Premios.jsx que abra el modal con estos datos
           }
        } else {
           // Si pasó más de media hora, lo borramos por seguridad
           localStorage.removeItem('compraPendiente');
        }
      } catch (e) {
          console.error("Error al leer compra pendiente", e);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Solo se ejecuta una vez al montar

  useEffect(() => {
    if (isOpen) {
      const savedDataStr = localStorage.getItem('compraPendiente');
      if (savedDataStr) {
          try {
              const savedData = JSON.parse(savedDataStr);
              // Solo restauramos si el evento guardado es el mismo que están intentando comprar
              if (premio && savedData.eventoId === premio.eventoId) {
                  // eslint-disable-next-line react-hooks/set-state-in-effect
                  setFormData(savedData.formData);
                  setPaso(savedData.paso);
                  setCantidad(savedData.cantidad);
              }
          } catch(e) { console.error(e) }
      }
    } else {
      setTimeout(() => {
        setPaso(1);
        const savedDataStr = localStorage.getItem('compraPendiente');
        if (savedDataStr) {
             try {
                const savedData = JSON.parse(savedDataStr);
                // Si lo cerraron manualmente, no borramos el localStorage, pero sí limpiamos la vista por si acaso
                setFormData(savedData.formData);
             } catch(e) {
              console.warn("Error al intentar leer datos al cerrar:", e);
            }
        } else {
             setFormData({ nombres: '', dni: '', celular: '', correo: '', operacion: '' });
        }
        setCantidad(1);
        setError('');
        setAceptaTerminos(false);
      }, 300); 
    }
    document.body.style.overflow = isOpen ? 'hidden' : 'unset';
    return () => { document.body.style.overflow = 'unset'; }
  }, [isOpen, premio]);

  if (!premio) return null;
  const totalPagar = premio.precioTicket * cantidad;

  return (
    <AnimatePresence>
      {isOpen && (
        <div key="modal-pago" className="fixed inset-0 z-[999999] flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
            className="bg-[#0a0a0a] border border-[#D4AF37]/30 rounded-[2rem] w-full max-w-md relative shadow-[0_0_50px_rgba(212,175,55,0.15)] flex flex-col max-h-[95vh] sm:max-h-[90vh] overflow-hidden"
          >
            
            {paso > 1 && paso < 4 ? (
              <button onClick={() => setPaso(paso - 1)} className="absolute top-4 left-4 text-gray-400 hover:text-[#D4AF37] bg-white/5 hover:bg-white/10 p-2 rounded-full z-10 transition-all flex items-center gap-2 text-xs pr-4">
                <ArrowLeft size={16} /> Volver
              </button>
            ) : null}
            
            <button onClick={cerrarManualmente} className="absolute top-4 right-4 text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 p-2 rounded-full z-10 transition-all">
              <X size={20} />
            </button>
            
            <div className="bg-[#111111] p-5 border-b border-white/5 text-center shrink-0 pt-12">
              <h2 className="text-xl font-black text-white uppercase tracking-widest mb-1">
                {paso === 1 && "Comprar Tickets"}
                {paso === 2 && "Realizar Pago"}
                {paso === 3 && "Verifica tus datos"}
                {paso === 4 && "¡Pago Registrado!"}
              </h2>
              {paso !== 4 && <p className="text-[#D4AF37] text-sm font-bold truncate px-6">{premio.nombre}</p>}
            </div>

            <div ref={scrollContainerRef} className="p-5 sm:p-6 overflow-y-auto flex-grow custom-scrollbar">
              
              {/* ================= PASO 1: DATOS ================= */}
              {paso === 1 && (
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-5">
                  <div className="bg-white/5 border border-white/10 p-4 rounded-2xl flex items-center justify-between">
                    <span className="text-gray-300 font-bold text-xs sm:text-sm uppercase tracking-wider">Cant. Tickets:</span>
                    <div className="flex items-center gap-4 bg-black rounded-xl border border-white/10 p-1.5 shadow-inner">
                      <button onClick={() => setCantidad(c => Math.max(1, c - 1))} className="p-1.5 bg-white/5 hover:bg-white/10 active:scale-95 text-white rounded-lg transition-all"><Minus size={16} /></button>
                      <span className="font-black text-white w-6 text-center text-lg">{cantidad}</span>
                      <button onClick={() => setCantidad(c => c + 1)} className="p-1.5 bg-white/5 hover:bg-white/10 active:scale-95 text-white rounded-lg transition-all"><Plus size={16} /></button>
                    </div>
                  </div>

                  <div className="flex justify-between items-center bg-gradient-to-r from-[#D4AF37]/10 to-transparent border border-[#D4AF37]/20 p-4 rounded-2xl">
                    <span className="text-gray-300 font-bold uppercase tracking-wider text-xs sm:text-sm">Total a pagar:</span>
                    <span className="text-2xl sm:text-3xl font-black text-[#D4AF37] drop-shadow-[0_0_10px_rgba(212,175,55,0.3)]">S/ {totalPagar}</span>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-[11px] sm:text-xs font-black text-gray-500 uppercase tracking-widest pl-1">1. Datos del Participante</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="col-span-2">
                        <label className="block text-white text-[11px] sm:text-xs font-bold mb-1.5 pl-1">Nombres y Apellidos (Como figura en tu DNI)</label>
                        <input name="nombres" value={formData.nombres} onChange={handleInputChange} type="text" className="w-full bg-[#111111] border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-[#D4AF37] outline-none transition-all" />
                      </div>
                      <div>
                        <label className="block text-white text-[11px] sm:text-xs font-bold mb-1.5 pl-1">DNI (8 dígitos)</label>
                        <input name="dni" value={formData.dni} onChange={handleInputChange} onKeyPress={soloNumeros} maxLength={8} type="text" inputMode="numeric" className="w-full bg-[#111111] border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-[#D4AF37] outline-none transition-all" />
                      </div>
                      <div>
                        <label className="block text-white text-[11px] sm:text-xs font-bold mb-1.5 pl-1">Celular (9 dígitos)</label>
                        <input name="celular" value={formData.celular} onChange={handleInputChange} onKeyPress={soloNumeros} maxLength={9} type="text" inputMode="numeric" className="w-full bg-[#111111] border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-[#D4AF37] outline-none transition-all" />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-white text-[11px] sm:text-xs font-bold mb-1.5 pl-1">Correo electrónico</label>
                        <input name="correo" value={formData.correo} onChange={handleInputChange} type="email" className="w-full bg-[#111111] border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-[#D4AF37] outline-none transition-all" />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* ================= PASO 2: YAPE Y OPERACIÓN ================= */}
              {paso === 2 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                  
                  <div className="bg-[#742284]/10 border border-[#742284]/30 rounded-2xl p-5 text-center relative overflow-hidden">
                    <div className="absolute -right-4 -top-4 w-20 h-20 bg-[#742284]/20 rounded-full blur-xl"></div>
                    <p className="text-gray-300 text-sm font-medium mb-1">Transfiere exactamente:</p>
                    <p className="text-3xl font-black text-white mb-3">S/ {totalPagar}</p>

                    <p className="text-xs text-gray-400 mb-4 px-2 leading-relaxed">
                      {isMobile 
                        ? "📸 Toma captura a este QR y súbelo desde la opción 'Escanear QR' de tu Yape, o copia el número de abajo:"
                        : "📱 Abre tu aplicación de Yape y escanea este código QR."
                      }
                    </p>
                    
                    <div className="flex flex-col items-center justify-center bg-white p-3 rounded-2xl max-w-[200px] sm:max-w-[260px] mx-auto relative z-10 mb-4 shadow-xl">
                      <img src="/qr-yape.jpeg" alt="QR Yape" className="w-full h-auto rounded-xl" />
                    </div>

                    {isMobile && (
                      <div className="space-y-3 relative z-10 max-w-[240px] mx-auto">
                        <div className="flex gap-2">
                          <div className="bg-black/50 border border-white/10 rounded-xl px-4 py-3 flex-grow flex items-center justify-center text-white font-black tracking-wider text-sm">
                            {NUMERO_YAPE}
                          </div>
                          <button onClick={copiarNumero} className={`px-4 rounded-xl font-bold flex flex-col items-center justify-center transition-all ${numeroCopiado ? 'bg-[#00E4A1]/20 text-[#00E4A1] border border-[#00E4A1]/30' : 'bg-white/10 text-white hover:bg-white/20'}`}>
                            {numeroCopiado ? <Check size={18} /> : <Copy size={18} />}
                          </button>
                        </div>
                      </div>
                    )}
                    <p className="text-xs text-[#D4AF37] font-bold mt-4 tracking-wider uppercase">A nombre de: Innovación B&C</p>
                  </div>

                  <div className="space-y-4 pt-2">
                    <h3 className="text-[11px] sm:text-xs font-black text-gray-400 uppercase tracking-widest pl-1 flex items-center gap-2">
                      <QrCode size={14} className="text-[#D4AF37]"/> N° de Operación / Plin (6+ dígitos)
                    </h3>
                    <div>
                      {/* 👇 MODIFICACIÓN 3: Quitamos onKeyPress={soloNumeros} y el inputMode="numeric", y actualizamos el placeholder */}
                      <input name="operacion" value={formData.operacion} onChange={handleInputChange} type="text" placeholder="Ej: 436544555 o PLIN123" className="w-full bg-[#111111] border border-[#742284]/50 rounded-xl px-4 py-4 text-white text-lg text-center focus:border-[#742284] focus:ring-1 focus:ring-[#742284]/50 outline-none transition-all font-black tracking-widest shadow-inner placeholder:text-gray-600 placeholder:font-normal" />
                    </div>
                  </div>

                  <div className="bg-black/30 border border-white/5 rounded-xl p-4 flex items-start gap-3">
                    <input type="checkbox" id="terminos" checked={aceptaTerminos} onChange={(e) => setAceptaTerminos(e.target.checked)} className="mt-0.5 w-5 h-5 accent-[#D4AF37] cursor-pointer rounded bg-black border-white/20 shrink-0" />
                    <label htmlFor="terminos" className="text-[11px] sm:text-xs text-gray-400 cursor-pointer leading-relaxed select-none">
                      He leído, entiendo y acepto los <a href="/terminos" target="_blank" rel="noopener noreferrer" className="text-[#D4AF37] font-bold hover:underline inline-flex items-center gap-1">Términos y Condiciones <FileText size={12}/></a> del sorteo.
                    </label>
                  </div>
                </motion.div>
              )}

              {/* ================= PASO 3: CONFIRMACIÓN ================= */}
              {paso === 3 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4">
                    <div>
                      <p className="text-gray-500 text-[10px] uppercase font-bold tracking-widest">Nombre Completo</p>
                      <p className="text-white font-bold text-lg">{formData.nombres}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-4">
                      <div>
                        <p className="text-gray-500 text-[10px] uppercase font-bold tracking-widest">DNI</p>
                        <p className="text-[#D4AF37] font-black text-lg">{formData.dni}</p>
                      </div>
                      <div>
                        <p className="text-gray-500 text-[10px] uppercase font-bold tracking-widest">N° Yape / Plin</p>
                        <p className="text-white font-bold text-lg">{formData.operacion}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-5 flex items-start gap-4">
                    <AlertTriangle className="text-red-500 shrink-0 mt-1" size={24} />
                    <div className="space-y-2">
                      <h4 className="text-red-500 font-black text-sm uppercase tracking-wider">¡Aviso Importante!</h4>
                      <p className="text-xs text-gray-300 leading-relaxed">
                        Según nuestros términos legales, si resultas ganador el premio <strong className="text-white">solo se entregará al titular del DNI: {formData.dni}</strong>. Si usas datos falsos, perderás el premio automáticamente.
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* ================= PASO 4: ÉXITO ================= */}
              {paso === 4 && (
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center flex flex-col items-center justify-center min-h-[300px]">
                  <motion.div initial={{ rotate: -180, scale: 0 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 15 }} className="w-24 h-24 bg-[#D4AF37]/20 rounded-full flex items-center justify-center mb-6 relative shadow-[0_0_50px_rgba(212,175,55,0.4)]">
                    <div className="absolute inset-0 border-4 border-[#D4AF37] rounded-full animate-ping opacity-30"></div>
                    <Clock size={48} className="text-[#D4AF37]" />
                  </motion.div>
                  
                  <div className="bg-[#111111] border border-white/10 rounded-2xl p-6 space-y-4 w-full relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-[#D4AF37]"></div>
                    <p className="text-gray-300 text-sm leading-relaxed text-left">Hemos recibido los datos. El administrador está <span className="text-[#D4AF37] font-bold">verificando tu pago</span> (Ref: <b>{formData.operacion.slice(-4)}</b>).</p>
                    <div className="w-full h-px bg-white/5"></div>
                    <p className="text-gray-400 text-xs text-left leading-relaxed">Una vez aprobado, tus <b>tickets oficiales</b> serán enviados a:<br/><span className="text-white font-bold block mt-1">{formData.correo}</span></p>
                  </div>
                </motion.div>
              )}

              {/* MOSTRADOR DE ERRORES */}
              <AnimatePresence>
                {error && paso < 4 && (
                  <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="text-red-500 bg-red-500/10 border border-red-500/20 p-3 rounded-xl text-xs font-bold text-center mt-4">
                    {error}
                  </motion.p>
                )}
              </AnimatePresence>

            </div>

            {/* ZONA DE BOTONES INFERIORES */}
            <div className="p-5 bg-[#111111] border-t border-white/5 shrink-0 flex gap-3">
              {paso === 1 && (
                <button onClick={irAPasoPago} className="w-full bg-gradient-to-r from-[#D4AF37] to-[#B8860B] text-black font-black uppercase tracking-widest py-4 rounded-xl text-sm hover:scale-[0.98] transition-all shadow-[0_0_20px_rgba(212,175,55,0.3)]">
                  Siguiente: Pagar S/ {totalPagar}
                </button>
              )}
              {paso === 2 && (
                <button onClick={validarYConfirmar} className="w-full bg-[#D4AF37] text-black font-black uppercase tracking-widest py-4 rounded-xl text-sm hover:scale-[0.98] transition-all shadow-[0_0_20px_rgba(212,175,55,0.3)]">
                  Verificar Pago
                </button>
              )}
              {paso === 3 && (
                <button onClick={ejecutarCompraFinal} disabled={procesando} className="w-full bg-[#D4AF37] text-black font-black uppercase tracking-widest py-4 rounded-xl text-sm hover:scale-[0.98] transition-all disabled:opacity-70 flex justify-center items-center gap-2">
                  {procesando ? (
                    <><div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin"></div> Procesando...</>
                  ) : <><CheckCircle2 size={18}/> Sí, todo es correcto</>}
                </button>
              )}
              {paso === 4 && (
                <button onClick={cerrarManualmente} className="w-full border-2 border-[#D4AF37]/30 hover:bg-[#D4AF37]/10 text-[#D4AF37] font-bold uppercase tracking-widest py-3.5 rounded-xl transition-all">
                  Cerrar Ventana
                </button>
              )}
            </div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}