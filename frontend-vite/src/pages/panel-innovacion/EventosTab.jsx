import { useState, useEffect } from 'react';
import { Gift, PlusCircle, X, Archive, ArchiveRestore, MapPin, Clock, ChevronDown, ChevronUp, Star } from 'lucide-react';
import { API_URL } from '../../config/api';

export default function EventosTab() {
  const [eventData, setEventData] = useState({
    name: '',
    drawDate: '',
    salesEndDate: '',
    description: '',
    ticketPrice: '',
  });
  const [loading, setLoading] = useState(false);
  const [eventosGuardados, setEventosGuardados] = useState([]);
  const [expandedEventId, setExpandedEventId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [savingProduct, setSavingProduct] = useState(false);
  const [productData, setProductData] = useState({ name: '', description: '', isReferential: true });
  const [imageFile, setImageFile] = useState(null);

  const fetchEvents = async () => {
    try {
      const res = await fetch(`${API_URL}/eventos`, {
        credentials: 'include'
      });
      const data = await res.json();
      if (Array.isArray(data)) {
        // Ordenamos para que los Activos salgan primero
        const ordenados = data.sort((a, b) => (a.isActive === b.isActive) ? 0 : a.isActive ? -1 : 1);
        setEventosGuardados(ordenados);
      }
    } catch (error) {
      console.error("Error cargando eventos", error);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchEvents(); 
  }, []);

  // CALCULAMOS CUÁNTOS DESTACADOS ACTIVOS HAY (MÁXIMO 8)
  const totalDestacados = eventosGuardados.reduce((total, evento) => {
    // Solo contamos los premios destacados de los eventos que están activos (En Curso)
    if (!evento.isActive) return total;
    return total + (evento.products?.filter(p => p.isFeatured).length || 0);
  }, 0);

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/eventos/crear`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(eventData),
        credentials: 'include',
      });
      if (!response.ok) throw new Error("Error al crear evento");
      alert("Evento creado con éxito");
      setEventData({ name: '', drawDate: '', salesEndDate: '', description: '', ticketPrice: '' });
      fetchEvents();
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleEventStatus = async (id, currentStatus) => {
    const accion = currentStatus ? "Archivar (Ocultar a clientes)" : "Reactivar (Mostrar a clientes)";
    if (!window.confirm(`¿Estás seguro de ${accion} este sorteo?`)) return;
    
    try {
      const response = await fetch(`${API_URL}/eventos/${id}/estado`, {
        method: 'PUT',
        credentials: 'include', 
      });
      
      if (!response.ok) throw new Error("Error al cambiar estado");
      fetchEvents();
    } catch (error) {
      alert(error.message);
    }
  };

  const openModal = (eventId) => {
    setSelectedEventId(eventId);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedEventId(null);
    setProductData({ name: '', description: '' });
    setImageFile(null);
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    setSavingProduct(true);
    try {
      const formData = new FormData();
      formData.append('eventId', selectedEventId);
      formData.append('name', productData.name);
      if (productData.description) formData.append('description', productData.description);
      if (imageFile) formData.append('image', imageFile);
      formData.append('isReferential', productData.isReferential);

      const response = await fetch(`${API_URL}/productos/crear`, {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Error al registrar premio");
      alert("¡Premio agregado con éxito!");
      closeModal();
      fetchEvents();
    } catch (error) {
      alert(error.message);
    } finally {
      setSavingProduct(false);
    }
  };

  const handleToggleFeatured = async (productId, currentStatus) => {
    // FRENO DE SEGURIDAD: Si quiere destacar uno nuevo (currentStatus es false) y ya hay 8
    if (!currentStatus && totalDestacados >= 8) {
      alert("⚠️ ¡Límite alcanzado!\n\nSolo puedes tener un máximo de 8 premios destacados en la pantalla de inicio.\n\nPor favor, quítale la estrella a otro premio antes de destacar este nuevo.");
      return; // Detenemos la ejecución aquí, no se hace la llamada al servidor
    }

    try {
      const res = await fetch(`${API_URL}/productos/${productId}/destacar`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isFeatured: !currentStatus }),
        credentials: 'include',
      });
      if (!res.ok) throw new Error("Error al actualizar estado");
      fetchEvents(); 
    } catch (error) {
      alert(error.message);
    }
  };

  const toggleEventDetails = (id) => {
    setExpandedEventId(expandedEventId === id ? null : id);
  };

  return (
    <>
      <div className="max-w-7xl mx-auto animate-in fade-in duration-300 pb-32 md:pb-16">
        <header className="mb-6 md:mb-8">
          <h1 className="text-2xl md:text-3xl font-black text-white uppercase tracking-wider">
            Gestión de Sorteos
          </h1>
        </header>

        {/* Formulario Crear Evento */}
        <div className="bg-[#111] border border-white/10 p-5 md:p-8 rounded-3xl mb-8 md:mb-12 shadow-2xl">
          <h3 className="text-lg md:text-xl font-bold text-[#D4AF37] mb-5 md:mb-6 flex items-center gap-2">
            <PlusCircle size={24} /> Aperturar Nuevo Sorteo
          </h3>
          <form onSubmit={handleCreateEvent} className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6">
            <div>
              <label className="block text-[11px] md:text-xs font-bold text-gray-400 uppercase mb-2">
                Nombre del Sorteo
              </label>
              <input
                type="text"
                required
                value={eventData.name}
                onChange={(e) => setEventData({ ...eventData, name: e.target.value })}
                className="w-full bg-black border border-white/10 rounded-xl py-3 px-4 text-white text-sm md:text-base focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37]/50 transition-colors"
              />
            </div>
            <div>
              <label className="block text-[11px] md:text-xs font-bold text-gray-400 uppercase mb-2">
                Precio del Ticket (S/)
              </label>
              <input
                type="number"
                step="0.50"
                required
                value={eventData.ticketPrice}
                onChange={(e) => setEventData({ ...eventData, ticketPrice: e.target.value })}
                className="w-full bg-black border border-white/10 rounded-xl py-3 px-4 text-white text-sm md:text-base focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37]/50 transition-colors"
              />
            </div>
            <div>
              <label className="block text-[11px] md:text-xs font-bold text-gray-400 uppercase mb-2">
                Cierre de Ventas Web
              </label>
              <input
                type="datetime-local"
                required
                value={eventData.salesEndDate}
                onChange={(e) => setEventData({ ...eventData, salesEndDate: e.target.value })}
                className="w-full bg-black border border-white/10 rounded-xl py-3 px-4 text-white text-sm md:text-base focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37]/50 [color-scheme:dark] transition-colors"
              />
            </div>
            <div>
              <label className="block text-[11px] md:text-xs font-bold text-gray-400 uppercase mb-2">
                Fecha del Evento en Vivo
              </label>
              <input
                type="datetime-local"
                required
                value={eventData.drawDate}
                onChange={(e) => setEventData({ ...eventData, drawDate: e.target.value })}
                className="w-full bg-black border border-white/10 rounded-xl py-3 px-4 text-white text-sm md:text-base focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37]/50 [color-scheme:dark] transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="md:col-span-2 bg-[#D4AF37] text-black font-extrabold py-3.5 rounded-xl transition-all hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100 mt-2 md:mt-0 shadow-[0_0_15px_rgba(212,175,55,0.3)]"
            >
              {loading ? 'Procesando...' : 'Guardar Sorteo'}
            </button>
          </form>
        </div>

        {/* CABECERA LISTA DE SORTEOS + CONTADOR DE DESTACADOS */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-5">
          <h3 className="text-xl font-bold text-white">Historial de Sorteos</h3>
          
          <div className={`border px-4 py-2 rounded-xl flex items-center gap-2 shadow-lg transition-colors ${totalDestacados >= 8 ? 'bg-red-500/10 border-red-500/30' : 'bg-[#111] border-white/10'}`}>
            <Star size={16} className={totalDestacados >= 8 ? "text-red-400" : "text-[#D4AF37]"} fill="currentColor" />
            <span className="text-sm font-bold text-gray-300">
              Cupos Destacados: <span className={totalDestacados >= 8 ? 'text-red-400 font-black text-base' : 'text-white'}>{totalDestacados}</span> / 8
            </span>
          </div>
        </div>

        {/* Lista de Sorteos Activos */}
        <div className="space-y-4">
          {eventosGuardados.map((evento) => (
            <div
              key={evento.id}
              className={`bg-[#0a0a0a] border border-white/10 rounded-2xl overflow-hidden transition-all hover:border-white/20 ${!evento.isActive ? 'opacity-70' : ''}`}
            >
              <div className="p-5 md:p-6 flex flex-col xl:flex-row justify-between xl:items-center gap-4">
                
                {/* Info del Evento */}
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h4 className="text-lg md:text-xl font-bold text-white leading-tight">{evento.name}</h4>
                    <span className="bg-[#D4AF37]/20 text-[#D4AF37] text-[11px] md:text-xs font-bold px-3 py-1 rounded-full border border-[#D4AF37]/30 whitespace-nowrap">
                      S/ {evento.ticketPrice}
                    </span>
                    {/* ETIQUETA VISUAL ACTIVO/ARCHIVADO */}
                    {evento.isActive ? (
                       <span className="bg-green-500/20 text-green-400 text-[10px] font-black uppercase px-2 py-1 rounded tracking-wider border border-green-500/30">En Curso</span>
                    ) : (
                       <span className="bg-gray-500/20 text-gray-400 text-[10px] font-black uppercase px-2 py-1 rounded tracking-wider border border-gray-500/30">Finalizado</span>
                    )}
                  </div>
                  
                  <div className="flex flex-col gap-1.5 mt-3">
                    <p className="text-xs md:text-sm text-gray-400 flex items-center gap-2">
                      <Clock size={16} className="text-red-400 shrink-0" />
                      <span className="truncate">Cierre: {new Date(evento.salesEndDate).toLocaleString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}</span>
                    </p>
                    <p className="text-xs md:text-sm text-gray-400 flex items-center gap-2">
                      <MapPin size={16} className="text-blue-400 shrink-0" />
                      <span className="truncate">En Vivo: {new Date(evento.drawDate).toLocaleString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}</span>
                    </p>
                  </div>
                </div>

                {/* Botones de Acción */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 mt-2 xl:mt-0">
                  <button
                    onClick={() => toggleEventDetails(evento.id)}
                    className="flex-1 sm:flex-none justify-center bg-[#111] hover:bg-[#222] text-white font-bold py-2.5 md:py-2 px-4 rounded-xl md:rounded-lg border border-white/10 transition-colors text-sm flex items-center gap-2"
                  >
                    {expandedEventId === evento.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    {evento.products?.length || 0} Premios
                  </button>
                  <button
                    onClick={() => openModal(evento.id)}
                    disabled={!evento.isActive}
                    className="flex-1 sm:flex-none justify-center bg-[#D4AF37] hover:bg-[#B8860B] text-black font-bold py-2.5 md:py-2 px-4 rounded-xl md:rounded-lg transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    + Agregar Premio
                  </button>
                  
                  {/* BOTÓN DE ARCHIVAR/REACTIVAR */}
                  <button
                    onClick={() => handleToggleEventStatus(evento.id, evento.isActive)}
                    className={`flex justify-center p-2.5 md:p-2 rounded-xl md:rounded-lg border transition-colors ${
                      evento.isActive 
                        ? 'text-yellow-500 hover:text-white hover:bg-yellow-500/20 border-transparent hover:border-yellow-500/30' 
                        : 'text-gray-500 hover:text-white hover:bg-gray-500/20 border-transparent hover:border-gray-500/30'
                    }`}
                    title={evento.isActive ? "Archivar Sorteo" : "Reactivar Sorteo"}
                  >
                    {evento.isActive ? <Archive size={20} /> : <ArchiveRestore size={20} />}
                  </button>
                </div>
              </div>

              {/* Premios expandibles */}
              {expandedEventId === evento.id && (
                <div className="bg-[#111] pt-6 md:pt-8 pb-5 px-5 md:px-6 border-t border-white/10 animate-in slide-in-from-top-2 duration-200">
                  <h5 className="text-[11px] md:text-sm font-bold text-gray-400 uppercase mb-4 md:mb-6 tracking-widest flex items-center gap-2">
                    <Gift size={16} /> Catálogo de Premios
                  </h5>
                  
                  {evento.products?.length === 0 ? (
                    <p className="text-sm text-gray-500 italic bg-black/50 p-4 rounded-xl border border-white/5 text-center">
                      No hay premios registrados en este sorteo.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {evento.products.map((premio) => (
                        <div
                          key={premio.id}
                          className={`bg-black border rounded-xl p-4 flex gap-4 items-center justify-between group transition-colors ${
                            premio.isFeatured ? 'border-[#D4AF37]/30 bg-[#D4AF37]/5' : 'border-white/10 hover:border-white/20'
                          }`}
                        >
                          <div className="flex gap-4 items-center flex-1 min-w-0">
                            <div className="w-14 h-14 md:w-16 md:h-16 rounded-lg bg-white/5 border border-white/10 flex-shrink-0 overflow-hidden flex items-center justify-center relative">
                              {premio.imageUrl ? (
                                <img
                                  src={premio.imageUrl}
                                  alt={premio.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <Gift className="text-gray-600" size={24} />
                              )}
                              
                              {premio.isFeatured && (
                                <div className="absolute top-0 right-0 bg-[#D4AF37] w-3 h-3 rounded-bl-lg shadow-sm"></div>
                              )}
                            </div>
                            
                            <div className="flex-1 min-w-0">
                              <p className="font-bold text-white text-sm flex flex-wrap items-center gap-2">
                                <span className="truncate">{premio.name}</span>
                                {premio.isFeatured && <span className="text-[9px] md:text-[10px] bg-[#D4AF37] text-black px-1.5 py-0.5 rounded uppercase tracking-wider font-black shrink-0">Destacado</span>}
                              </p>
                              {premio.description && (
                                <p className="text-[11px] md:text-xs text-gray-500 mt-1 line-clamp-2 leading-snug">
                                  {premio.description}
                                </p>
                              )}
                            </div>
                          </div>
                          
                          <button
                            onClick={() => handleToggleFeatured(premio.id, premio.isFeatured)}
                            disabled={!evento.isActive}
                            className={`p-2 md:p-2.5 rounded-xl transition-all border shrink-0 disabled:opacity-30 disabled:cursor-not-allowed ${
                              premio.isFeatured
                                ? 'bg-[#D4AF37] text-black border-transparent shadow-[0_0_15px_rgba(212,175,55,0.4)] hover:bg-[#b5952f]'
                                : 'bg-white/5 text-gray-500 border-white/10 hover:text-white hover:bg-white/10'
                            }`}
                            title={premio.isFeatured ? "Quitar de destacados" : "Destacar en Inicio"}
                          >
                            <Star size={18} fill={premio.isFeatured ? "currentColor" : "none"} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Modal Agregar Premio */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <div className="bg-[#111] border border-white/10 rounded-3xl p-6 md:p-8 w-full max-w-lg relative shadow-2xl max-h-[90vh] overflow-y-auto custom-scrollbar animate-in zoom-in-95 duration-200">
            <button
              onClick={closeModal}
              className="absolute top-5 right-5 text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 p-1.5 rounded-full transition-colors"
            >
              <X size={20} />
            </button>
            
            <h2 className="text-xl md:text-2xl font-black text-white uppercase mb-6 flex items-center gap-2 pr-8">
              <Gift className="text-[#D4AF37] shrink-0" /> Nuevo Premio
            </h2>
            
            <form onSubmit={handleCreateProduct} className="space-y-4">
              <div>
                <label className="block text-[11px] md:text-xs font-bold text-gray-400 uppercase mb-2">
                  Nombre del Premio
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej: PlayStation 5"
                  value={productData.name}
                  onChange={(e) => setProductData({ ...productData, name: e.target.value })}
                  className="w-full bg-black border border-white/10 rounded-xl py-3 px-4 text-white text-sm md:text-base focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37]/50 transition-colors"
                />
              </div>
              <div>
                <label className="block text-[11px] md:text-xs font-bold text-gray-400 uppercase mb-2">
                  Descripción (Opcional)
                </label>
                <input
                  type="text"
                  placeholder="Ej: Edición Slim 1TB"
                  value={productData.description}
                  onChange={(e) => setProductData({ ...productData, description: e.target.value })}
                  className="w-full bg-black border border-white/10 rounded-xl py-3 px-4 text-white text-sm md:text-base focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37]/50 transition-colors"
                />
              </div>
              <div>
                <label className="block text-[11px] md:text-xs font-bold text-gray-400 uppercase mb-2">
                  Foto del Premio
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files[0])}
                  className="w-full bg-black border border-white/10 rounded-xl py-2 px-3 text-white text-sm focus:border-[#D4AF37] focus:outline-none 
                  file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[#D4AF37] file:text-black hover:file:bg-[#B8860B] transition-all cursor-pointer"
                />
              </div>

              {/* 👇 NUEVO CHECKBOX 👇 */}
              <div className="bg-black/30 border border-white/5 rounded-xl p-3 flex items-start gap-3 mt-2">
                <input 
                  type="checkbox" 
                  id="referencial" 
                  checked={productData.isReferential} 
                  onChange={(e) => setProductData({...productData, isReferential: e.target.checked})} 
                  className="mt-0.5 w-4 h-4 accent-[#D4AF37] cursor-pointer rounded bg-black border-white/20 shrink-0" 
                />
                <label htmlFor="referencial" className="text-[11px] text-gray-400 cursor-pointer select-none leading-tight">
                  Mostrar etiqueta de <strong className="text-white">"Imagen referencial"</strong> en el catálogo público (Recomendado legalmente).
                </label>
              </div>
              
              <button
                type="submit"
                disabled={savingProduct}
                className="w-full bg-[#D4AF37] text-black font-extrabold py-3.5 rounded-xl transition-all hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100 mt-6 shadow-[0_0_15px_rgba(212,175,55,0.3)]"
              >
                {savingProduct ? 'Guardando...' : 'Confirmar Premio'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}