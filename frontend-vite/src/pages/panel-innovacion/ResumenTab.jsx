import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DollarSign, Ticket, Users, Gift, TrendingUp, Clock } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { API_URL } from '../../config/api';

export default function ResumenTab() {
  const navigate = useNavigate();
  const [metricas, setMetricas] = useState({
    ingresosTotales: 0,
    ticketsVendidos: 0,
    totalClientes: 0,
    sorteosActivos: 0,
    ultimasVentas: [],
    graficoReal: []
  });
  const [cargando, setCargando] = useState(true);

  // Estados para el filtro de fechas
  const [rangoSeleccionado, setRangoSeleccionado] = useState('7_DIAS'); // 'HOY', '7_DIAS', 'MES', 'HISTORICO', 'CUSTOM'
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');

  const manejarErrorSesion = () => {
    alert("🔒 Tu sesión ha expirado por inactividad. Por favor, vuelve a ingresar.");
    localStorage.removeItem('adminToken');
    navigate('/panel-innovacion');
  };

  // Función encargada de calcular las fechas basándose en los botones rápidos
  const obtenerQueryStringRangos = () => {
    const hoy = new Date();
    const anioActual = hoy.getFullYear();
    const mesActual = hoy.getMonth();
    const diaActual = hoy.getDate();

    let inicio, fin;

    if (rangoSeleccionado === 'HOY') {
      // Calculamos HOY usando la zona horaria local correcta
      const offset = hoy.getTimezoneOffset();
      const hoyLocal = new Date(hoy.getTime() - (offset * 60 * 1000));
      inicio = hoyLocal.toISOString().split('T')[0];
      fin = inicio; // El inicio y fin es el mismo día
      
    } else if (rangoSeleccionado === '7_DIAS') {
      // 👇 MAGIA: Bloques fijos semanales (1-7, 8-14, 15-21, 22-Fin de mes)
      let diaInicio, diaFin;

      if (diaActual <= 7) {
        diaInicio = 1; diaFin = 7;
      } else if (diaActual <= 14) {
        diaInicio = 8; diaFin = 14;
      } else if (diaActual <= 21) {
        diaInicio = 15; diaFin = 21;
      } else {
        diaInicio = 22;
        diaFin = new Date(anioActual, mesActual + 1, 0).getDate(); // Último día del mes actual
      }

      const fInicio = new Date(anioActual, mesActual, diaInicio);
      const fFin = new Date(anioActual, mesActual, diaFin);

      // Ajustamos la zona horaria para Perú/Local
      inicio = new Date(fInicio.getTime() - (fInicio.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
      fin = new Date(fFin.getTime() - (fFin.getTimezoneOffset() * 60000)).toISOString().split('T')[0];

    } else if (rangoSeleccionado === 'MES') {
      const fInicio = new Date(anioActual, mesActual, 1);
      const fFin = new Date(anioActual, mesActual + 1, 0); // Último día del mes

      inicio = new Date(fInicio.getTime() - (fInicio.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
      fin = new Date(fFin.getTime() - (fFin.getTimezoneOffset() * 60000)).toISOString().split('T')[0];

    } else if (rangoSeleccionado === 'CUSTOM') {
      if (!fechaInicio || !fechaFin) return ''; // No filtra hasta tener ambas fechas
      return `?inicio=${fechaInicio}&fin=${fechaFin}`;
      
    } else {
      return ''; // Histórico / Todos (No envía fechas al backend)
    }

    return `?inicio=${inicio}&fin=${fin}`;
  };

  useEffect(() => {
    const fetchMetricas = async () => {
      const queryParams = obtenerQueryStringRangos();
      // Si eligió personalizado pero aún no llena las fechas, no disparamos la consulta
      if (rangoSeleccionado === 'CUSTOM' && !queryParams) return;

      setCargando(true);
      try {
        const token = localStorage.getItem('adminToken');
        const res = await fetch(`${API_URL}/admin/metrics${queryParams}`, {
          headers: { 'Authorization': `Bearer ${token}` },
          credentials: 'include'
        });

        if (res.status === 401) return manejarErrorSesion();
        
        if (res.ok) {
          const data = await res.json();
          setMetricas(data);
        }
      } catch (error) {
        console.error("Error al cargar métricas:", error);
      } finally {
        setCargando(false);
      }
    };

    fetchMetricas();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rangoSeleccionado, fechaInicio, fechaFin]);

  if (cargando && metricas.graficoReal.length === 0) {
    return (
      <div className="flex flex-col justify-center items-center h-full min-h-[400px]">
        <div className="animate-spin rounded-full h-14 w-14 border-t-4 border-b-4 border-[#D4AF37]"></div>
        <p className="mt-6 text-[#D4AF37] font-black tracking-widest uppercase text-sm animate-pulse">Cargando Métricas...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto animate-in fade-in duration-300 pb-28 md:pb-10">
      
      {/* CABECERA Y PANEL DE FILTROS RESPONSIVE */}
      <header className="mb-8 flex flex-col xl:flex-row xl:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-white uppercase tracking-wider">
            Dashboard Principal
          </h1>
          <p className="text-gray-400 text-sm mt-1">Resumen financiero y actividad en tiempo real de Innovación B&C.</p>
        </div>

        {/* CONTROLES DE FECHA */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-[#111] p-2 rounded-2xl border border-white/10 w-full xl:w-auto">
          {/* Botones rápidos */}
          <div className="grid grid-cols-4 sm:flex gap-1.5">
            {['HOY', '7_DIAS', 'MES', 'HISTORICO'].map((tipo) => (
              <button
                key={tipo}
                onClick={() => setRangoSeleccionado(tipo)}
                className={`px-3 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all border ${
                  rangoSeleccionado === tipo
                    ? 'bg-[#D4AF37] text-black border-[#D4AF37] shadow-[0_0_10px_rgba(212,175,55,0.2)]'
                    : 'bg-black/40 text-gray-400 border-transparent hover:text-white hover:bg-black/60'
                }`}
              >
                {tipo === 'HOY' && 'Hoy'}
                {tipo === '7_DIAS' && 'Esta Sem'}
                {tipo === 'MES' && 'Mes'}
                {tipo === 'HISTORICO' && 'Todo'}
              </button>
            ))}
          </div>

          <div className="hidden sm:block w-px h-6 bg-white/10 mx-1"></div>

          {/* Botón personalizado con inputs */}
          <div className="flex flex-1 sm:flex-initial items-center gap-2">
            <button
              onClick={() => setRangoSeleccionado('CUSTOM')}
              className={`px-3 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all border shrink-0 ${
                rangoSeleccionado === 'CUSTOM'
                  ? 'bg-[#D4AF37] text-black border-[#D4AF37]'
                  : 'bg-black/40 text-gray-400 border-transparent hover:text-white'
              }`}
            >
              Calendario
            </button>
            
            {rangoSeleccionado === 'CUSTOM' && (
              <div className="flex items-center gap-1.5 animate-in slide-in-from-right-3 duration-200 w-full">
                <input
                  type="date"
                  value={fechaInicio}
                  onChange={(e) => setFechaInicio(e.target.value)}
                  className="bg-black border border-white/10 rounded-lg px-2 py-1 text-xs font-bold text-white focus:border-[#D4AF37] outline-none w-full sm:w-auto [&::-webkit-calendar-picker-indicator]:invert cursor-pointer"
                />
                <span className="text-gray-600 text-xs font-bold">al</span>
                <input
                  type="date"
                  value={fechaFin}
                  onChange={(e) => setFechaFin(e.target.value)}
                  className="bg-black border border-white/10 rounded-lg px-2 py-1 text-xs font-bold text-white focus:border-[#D4AF37] outline-none w-full sm:w-auto [&::-webkit-calendar-picker-indicator]:invert cursor-pointer"
                />
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ── TARJETAS DE KPIs (Actualizadas dinámicamente) ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-[#111] border border-white/10 rounded-2xl p-6 shadow-xl relative overflow-hidden group hover:border-[#D4AF37]/30 transition-all">
          <div className="absolute top-0 right-0 p-4 opacity-5"><DollarSign size={80} /></div>
          <div className="flex items-center gap-4 mb-4">
            <div className="bg-green-500/20 p-3 rounded-xl text-green-500"><DollarSign size={24} /></div>
            <h3 className="text-gray-400 font-bold text-sm uppercase tracking-wider">Ingresos</h3>
          </div>
          <p className="text-3xl font-black text-white">S/ {Number(metricas.ingresosTotales || 0).toFixed(2)}</p>
        </div>

        <div className="bg-[#111] border border-white/10 rounded-2xl p-6 shadow-xl relative overflow-hidden group hover:border-[#D4AF37]/30 transition-all">
          <div className="absolute top-0 right-0 p-4 opacity-5"><Ticket size={80} /></div>
          <div className="flex items-center gap-4 mb-4">
            <div className="bg-[#D4AF37]/20 p-3 rounded-xl text-[#D4AF37]"><Ticket size={24} /></div>
            <h3 className="text-gray-400 font-bold text-sm uppercase tracking-wider">Tickets Vendidos</h3>
          </div>
          <p className="text-3xl font-black text-white">{metricas.ticketsVendidos || 0} <span className="text-sm font-normal text-gray-500">unids</span></p>
        </div>

        <div className="bg-[#111] border border-white/10 rounded-2xl p-6 shadow-xl relative overflow-hidden group hover:border-[#D4AF37]/30 transition-all">
          <div className="absolute top-0 right-0 p-4 opacity-5"><Users size={80} /></div>
          <div className="flex items-center gap-4 mb-4">
            <div className="bg-blue-500/20 p-3 rounded-xl text-blue-400"><Users size={24} /></div>
            <h3 className="text-gray-400 font-bold text-sm uppercase tracking-wider">Clientes Reg.</h3>
          </div>
          <p className="text-3xl font-black text-white">{metricas.totalClientes || 0} <span className="text-sm font-normal text-gray-500">total</span></p>
        </div>

        <div className="bg-[#111] border border-white/10 rounded-2xl p-6 shadow-xl relative overflow-hidden group hover:border-[#D4AF37]/30 transition-all">
          <div className="absolute top-0 right-0 p-4 opacity-5"><Gift size={80} /></div>
          <div className="flex items-center gap-4 mb-4">
            <div className="bg-purple-500/20 p-3 rounded-xl text-purple-400"><Gift size={24} /></div>
            <h3 className="text-gray-400 font-bold text-sm uppercase tracking-wider">Sorteos Activos</h3>
          </div>
          <p className="text-3xl font-black text-white">{metricas.sorteosActivos || 0} <span className="text-sm font-normal text-gray-500">activos</span></p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ── GRÁFICO REAL DE RENDIMIENTO ── */}
        <div className="lg:col-span-2 bg-[#111] border border-white/10 rounded-3xl p-6 shadow-2xl flex flex-col">
          <div className="flex items-center gap-3 mb-6 border-b border-white/10 pb-4">
            <TrendingUp className="text-[#D4AF37]" size={24} />
            <h2 className="text-lg font-bold text-white uppercase tracking-wider">Historial de Ventas del Rango</h2>
          </div>
          <div style={{ width: '100%', height: 300 }}>
            {/* Cargando interno ligero para el gráfico */}
            {cargando ? (
              <div className="h-full w-full flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-[#D4AF37]" />
              </div>
            ) : (
              <ResponsiveContainer width="99%" height="100%">
                <BarChart data={metricas.graficoReal} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                  <XAxis dataKey="nombre" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(value) => `S/${value}`} />
                  <Tooltip 
                    cursor={{ fill: '#ffffff05' }}
                    contentStyle={{ backgroundColor: '#1a1a1a', borderColor: '#ffffff20', borderRadius: '12px', color: '#fff' }}
                    itemStyle={{ color: '#D4AF37', fontWeight: 'bold' }}
                  />
                  <Bar dataKey="ventas" fill="#D4AF37" radius={[6, 6, 0, 0]} barSize={35} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* ── ÚLTIMAS VENTAS FILTRADAS ── */}
        <div className="bg-[#111] border border-white/10 rounded-3xl p-6 shadow-2xl flex flex-col min-h-[350px]">
          <div className="flex items-center justify-between mb-6 border-b border-white/10 pb-4 shrink-0">
            <div className="flex items-center gap-3">
              <Clock className="text-[#D4AF37]" size={24} />
              <h2 className="text-lg font-bold text-white uppercase tracking-wider">Ventas Recientes</h2>
            </div>
            <span className="bg-green-500/20 text-green-400 text-xs font-bold px-2 py-1 rounded">LIVE</span>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto custom-scrollbar pr-2 max-h-[350px] md:max-h-[300px]">
            {metricas.ultimasVentas && metricas.ultimasVentas.length > 0 ? (
              metricas.ultimasVentas.map((venta) => (
                <div key={venta.id} className="bg-black border border-white/5 p-4 rounded-xl flex justify-between items-center group hover:border-white/10 transition-colors">
                  <div className="min-w-0 pr-4">
                    <p className="text-white font-bold text-sm truncate group-hover:text-[#D4AF37] transition-colors">
                      {venta.customer?.fullName || "Cliente"}
                    </p>
                    <p className="text-gray-500 text-[10px] uppercase font-bold mt-1 tracking-wider">
                      {new Date(venta.createdAt).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-green-500 font-black text-sm">+ S/ {venta.totalPrice}</p>
                    <p className="text-gray-600 text-[10px] font-bold">{venta.quantity} {venta.quantity === 1 ? 'ticket' : 'tickets'}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center opacity-50 pb-10">
                <Ticket size={40} className="text-gray-600 mb-3" />
                <p className="text-gray-400 text-sm text-center">No hay ventas registradas en este período.</p>
              </div>
            )}
          </div>
        </div>
      </div>

    </div>
  );
}