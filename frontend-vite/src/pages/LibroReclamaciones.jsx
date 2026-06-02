import { useState } from 'react';
import { BookOpen, User, FileText, Send, CheckCircle2, AlertTriangle } from 'lucide-react';
import { API_URL } from '../config/api'; // Asegúrate de tener esta ruta correcta

export default function LibroReclamaciones() {
  const [formData, setFormData] = useState({
    nombres: '',
    apellidos: '',
    dni: '',
    celular: '',
    correo: '',
    direccion: '',
    tipo: 'Reclamo',
    detalle: '',
    pedido: ''
  });

  const [estado, setEstado] = useState('idle'); // idle, loading, success, error
  const [mensajeError, setMensajeError] = useState('');
  const [numeroReclamo, setNumeroReclamo] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if ((name === 'dni' || name === 'celular') && !/^\d*$/.test(value)) return;
    if (name === 'dni' && value.length > 8) return;
    if (name === 'celular' && value.length > 9) return;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setEstado('loading');
    setMensajeError('');

    // Validaciones básicas
    if (Object.values(formData).some(val => val.trim() === '')) {
      setEstado('error');
      setMensajeError('Por favor, completa todos los campos obligatorios.');
      return;
    }

    try {
      const res = await fetch(`${API_URL}/reclamaciones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!res.ok) throw new Error('Error al enviar el formulario');

      // 👇 ESTA ES LA PARTE QUE DEBÍAS ACTUALIZAR 👇
      // Leemos la respuesta exitosa del Backend
      const data = await res.json(); 
      
      // Colocamos el número EXACTO que se mandó por correo
      setNumeroReclamo(data.numeroReclamo); 
      
      // Activamos la pantalla verde de éxito
      setEstado('success');

    } catch (error) {
      console.error(error);
      setEstado('error');
      setMensajeError('Hubo un error de conexión. Por favor, intenta nuevamente en unos minutos.');
    }
  };
  

  if (estado === 'success') {
    return (
      <div className="min-h-screen bg-[#0A0A0A] pt-32 pb-24 px-4 flex flex-col items-center justify-center">
        <div className="bg-[#111] border border-green-500/30 rounded-3xl p-8 md:p-12 max-w-2xl w-full text-center shadow-[0_0_30px_rgba(34,197,94,0.1)]">
          <CheckCircle2 size={80} className="text-green-500 mx-auto mb-6" />
          <h2 className="text-3xl font-black text-white uppercase tracking-widest mb-4">Reclamo Registrado</h2>
          <p className="text-gray-400 text-lg mb-6">
            Tu solicitud ha sido ingresada exitosamente a nuestro sistema.
          </p>
          <div className="bg-black/50 border border-white/10 rounded-xl p-6 mb-8">
            <p className="text-sm text-gray-500 uppercase tracking-widest font-bold mb-2">Número de Seguimiento</p>
            <p className="text-4xl font-black text-[#D4AF37] tracking-widest">{numeroReclamo}</p>
          </div>
          <p className="text-sm text-gray-400 leading-relaxed">
            Hemos enviado una copia de este documento al correo: <strong className="text-white">{formData.correo}</strong>. 
            Te daremos una respuesta formal en un plazo máximo de quince (15) días hábiles.
          </p>
          <button 
            onClick={() => window.location.href = '/'}
            className="mt-8 bg-white/10 hover:bg-white/20 text-white font-bold py-3 px-8 rounded-xl transition-all border border-white/10"
          >
            Volver al Inicio
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] pt-28 pb-24 px-4">
      <div className="max-w-4xl mx-auto">
        
        {/* Cabecera del Documento */}
        <div className="text-center mb-10">
          <BookOpen size={48} className="text-[#D4AF37] mx-auto mb-4" />
          <h1 className="text-3xl md:text-5xl font-black text-white uppercase tracking-widest mb-4">
            Libro de <span className="text-[#D4AF37]">Reclamaciones</span>
          </h1>
          <p className="text-gray-400 text-sm md:text-base leading-relaxed max-w-2xl mx-auto">
            Conforme a lo establecido en el Código de Protección y Defensa del Consumidor, esta institución cuenta con un Libro de Reclamaciones Virtual a tu disposición.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-[#111] border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl space-y-8">
          
          {/* SECCIÓN 1: Datos del Consumidor */}
          <div>
            <h3 className="text-lg font-bold text-[#D4AF37] uppercase tracking-wider mb-6 flex items-center gap-2 border-b border-white/10 pb-4">
              <User size={20} /> 1. Datos del Consumidor
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-white text-xs font-bold mb-2 uppercase tracking-wide">Nombres Completos</label>
                <input required name="nombres" value={formData.nombres} onChange={handleInputChange} type="text" className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-[#D4AF37] outline-none transition-all" />
              </div>
              <div>
                <label className="block text-white text-xs font-bold mb-2 uppercase tracking-wide">Apellidos Completos</label>
                <input required name="apellidos" value={formData.apellidos} onChange={handleInputChange} type="text" className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-[#D4AF37] outline-none transition-all" />
              </div>
              <div>
                <label className="block text-white text-xs font-bold mb-2 uppercase tracking-wide">DNI / CE</label>
                <input required name="dni" value={formData.dni} onChange={handleInputChange} type="text" maxLength={8} className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-[#D4AF37] outline-none transition-all" />
              </div>
              <div>
                <label className="block text-white text-xs font-bold mb-2 uppercase tracking-wide">Celular</label>
                <input required name="celular" value={formData.celular} onChange={handleInputChange} type="text" maxLength={9} className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-[#D4AF37] outline-none transition-all" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-white text-xs font-bold mb-2 uppercase tracking-wide">Correo Electrónico</label>
                <input required name="correo" value={formData.correo} onChange={handleInputChange} type="email" className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-[#D4AF37] outline-none transition-all" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-white text-xs font-bold mb-2 uppercase tracking-wide">Dirección Física (Opcional)</label>
                <input name="direccion" value={formData.direccion} onChange={handleInputChange} type="text" placeholder="Av / Calle / Jr - Distrito - Ciudad" className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-[#D4AF37] outline-none transition-all" />
              </div>
            </div>
          </div>

          {/* SECCIÓN 2: Detalle */}
          <div>
            <h3 className="text-lg font-bold text-[#D4AF37] uppercase tracking-wider mb-6 flex items-center gap-2 border-b border-white/10 pb-4">
              <FileText size={20} /> 2. Detalle de la Solicitud
            </h3>
            
            <div className="space-y-6">
              <div>
                <label className="block text-white text-xs font-bold mb-3 uppercase tracking-wide">Tipo de Solicitud</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer bg-black px-4 py-3 border border-white/10 rounded-xl hover:border-[#D4AF37] transition-all">
                    <input type="radio" name="tipo" value="Reclamo" checked={formData.tipo === 'Reclamo'} onChange={handleInputChange} className="accent-[#D4AF37]" />
                    <span className="text-sm text-white font-bold">Reclamo</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer bg-black px-4 py-3 border border-white/10 rounded-xl hover:border-[#D4AF37] transition-all">
                    <input type="radio" name="tipo" value="Queja" checked={formData.tipo === 'Queja'} onChange={handleInputChange} className="accent-[#D4AF37]" />
                    <span className="text-sm text-white font-bold">Queja</span>
                  </label>
                </div>
                <p className="text-[11px] text-gray-500 mt-2 ml-1">
                  * <strong className="text-gray-400">Reclamo:</strong> Disconformidad relacionada a los tickets o premios. <br/>
                  * <strong className="text-gray-400">Queja:</strong> Malestar o descontento respecto a la atención al cliente.
                </p>
              </div>

              <div>
                <label className="block text-white text-xs font-bold mb-2 uppercase tracking-wide">Detalle del {formData.tipo}</label>
                <textarea required name="detalle" value={formData.detalle} onChange={handleInputChange} rows="4" placeholder={`Explica detalladamente el motivo de tu ${formData.tipo.toLowerCase()}...`} className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-[#D4AF37] outline-none transition-all resize-none"></textarea>
              </div>

              <div>
                <label className="block text-white text-xs font-bold mb-2 uppercase tracking-wide">Pedido del Consumidor</label>
                <textarea required name="pedido" value={formData.pedido} onChange={handleInputChange} rows="2" placeholder="¿Qué solución esperas por parte de la empresa?" className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-[#D4AF37] outline-none transition-all resize-none"></textarea>
              </div>
            </div>
          </div>

          {estado === 'error' && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 flex items-start gap-3">
              <AlertTriangle className="text-red-500 shrink-0 mt-0.5" size={20} />
              <p className="text-red-400 text-sm font-bold">{mensajeError}</p>
            </div>
          )}

          <div className="border-t border-white/10 pt-6">
            <button 
              type="submit" 
              disabled={estado === 'loading'}
              className="w-full bg-[#D4AF37] hover:bg-[#b5952f] text-black font-black uppercase tracking-widest py-4 rounded-xl text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {estado === 'loading' ? (
                <><div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin"></div> Enviando Documento...</>
              ) : (
                <><Send size={18} /> Enviar {formData.tipo}</>
              )}
            </button>
            <p className="text-center text-[10px] text-gray-500 mt-4 leading-relaxed">
              Al enviar este formulario, usted declara que la información proporcionada es verdadera y autoriza a INNOVACIÓN B&C E.I.R.L. a comunicarse con usted por los medios registrados.
            </p>
          </div>

        </form>
      </div>
    </div>
  );
}