import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';
import { ShieldCheck, XCircle, CheckCircle, RefreshCcw, Scan, Camera, Upload } from 'lucide-react';
import { API_URL } from '../../config/api'; 

export default function EscanerTab() {
  const navigate = useNavigate();
  const [resultado, setResultado] = useState(null);
  const [escaneando, setEscaneando] = useState(false); 
  const [cargando, setCargando] = useState(false);
  const [modoSubida, setModoSubida] = useState(false);
  const [camaras, setCamaras] = useState([]);
  const [camaraSeleccionada, setCamaraSeleccionada] = useState(null);

  const resultadoRef = useRef(null);
  const scannerRef = useRef(null); 
  const inputFileRef = useRef(null);

  // 1. ─── Lógica de validación central ────────────────────────────────
  const validarHash = async (decodedText) => {
    try {
      let hash = decodedText;
      try {
        const url = new URL(decodedText);
        const partes = url.pathname.split('/').filter(Boolean);
        hash = partes[partes.length - 1] ?? decodedText;
      } catch {
        // No es URL, continuamos normal
      }

      const hashSeguro = encodeURIComponent(hash.trim());

      const res = await fetch(`${API_URL}/admin/tickets/validar/${hashSeguro}`, {
        method: 'GET',
        credentials: 'include', 
      });

      if (res.status === 401) {
        alert("🔒 Tu sesión ha expirado por inactividad. Por favor, vuelve a ingresar.");
        localStorage.removeItem('adminToken');
        navigate('/panel-innovacion');
        return;
      }

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.mensaje || `Error ${res.status}`);
      }

      setResultado(data);

    } catch (error) {
      console.error("Error validando el ticket:", error);
      const esSintaxisJSON = error instanceof SyntaxError;
      setResultado({
        valido: false,
        mensaje: esSintaxisJSON
          ? "Error de conexión con el servidor. Revisa tu internet."
          : (error.message || "❌ TICKET FALSO O NO REGISTRADO"),
      });
    } finally {
      setCargando(false);
    }
  };

  // 2. ─── Callback al leer un QR (Cámara) ──────────────────────────────
  const onScanSuccess = async (decodedText, scannerInstance) => {
    setEscaneando(false);
    setCargando(true);

    if (scannerInstance && scannerInstance.isScanning) {
      try { await scannerInstance.stop(); } catch { /* Silenciado */ }
    }

    setTimeout(() => {
      resultadoRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 200);

    await validarHash(decodedText.trim());
  };

  // 3. ─── Iniciar cámara ───────────────────────────────────────────────
  const iniciarEscaner = async () => {
    setResultado(null);
    setModoSubida(false);

    try {
      const dispositivosCamara = await Html5Qrcode.getCameras();
      if (!dispositivosCamara || dispositivosCamara.length === 0) {
        alert("No se encontró ninguna cámara disponible.");
        return;
      }
      setCamaras(dispositivosCamara);
      const trasera = dispositivosCamara.find(c =>
        c.label.toLowerCase().includes('back') ||
        c.label.toLowerCase().includes('trasera') ||
        c.label.toLowerCase().includes('rear') ||
        c.label.toLowerCase().includes('environment')
      );
      setCamaraSeleccionada(trasera?.id || dispositivosCamara[0].id);
      setEscaneando(true);
    } catch (error) {
      console.error("Error accediendo a cámaras:", error);
      alert("No se pudo acceder a la cámara. Revisa los permisos del navegador.");
    }
  };

  // 4. ─── Subida de imagen (Auto-Reintento Inteligente) ───────────────────────────────
  const onArchivoSeleccionado = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCargando(true);
    setResultado(null);
    setModoSubida(false);

    try {
      const scanner = new Html5Qrcode("reader-imagen");
      let textoQR = null;

      try {
        // PRIMER INTENTO:
        textoQR = await scanner.scanFile(file, false);
      // eslint-disable-next-line no-unused-vars
      } catch (error) {
        // SEGUNDO INTENTO (SILENCIOSO): El motor de lectura a veces tarda en cargar en memoria la primera vez
        console.warn("Primer escaneo falló, reintentando carga del motor...");
        await new Promise(resolve => setTimeout(resolve, 600)); // Esperamos medio segundo
        textoQR = await scanner.scanFile(file, false);
      }
      
      try { scanner.clear(); } catch { /* Silenciado */ } 
      
      // Si llegó hasta aquí, el QR fue leído con éxito
      await validarHash(textoQR.trim());

    } catch (error) {
      // Si falla en ambos intentos, es porque la imagen de verdad no tiene QR o está borrosa
      console.error("Error definitivo escaneando imagen:", error);
      setResultado({ 
        valido: false, 
        mensaje: "No se detectó un código QR. Asegúrate de que la captura sea clara y el QR esté centrado." 
      });
      setCargando(false);
    }
    
    // Limpiamos el input para que puedas subir la misma foto 2 veces si quieres
    if (inputFileRef.current) inputFileRef.current.value = '';
  };

  const reiniciar = () => {
    setResultado(null);
    setEscaneando(false);
    setModoSubida(false);
    setCamaraSeleccionada(null);
  };

  // 5. ─── Montar/desmontar el escáner (useEffect) ──────────────────────
  useEffect(() => {
    if (!escaneando || !camaraSeleccionada) return;

    const html5Qrcode = new Html5Qrcode("reader");
    scannerRef.current = html5Qrcode;

    const iniciar = async () => {
      try {
        await html5Qrcode.start(
          camaraSeleccionada,
          { fps: 10, qrbox: { width: 250, height: 250 } },
          (decodedText) => onScanSuccess(decodedText, html5Qrcode),
          () => {} // Ignoramos fallos por frame
        );
      } catch (error) {
        console.error("Error iniciando escáner:", error);
        setEscaneando(false);
      }
    };
    
    iniciar();

    return () => {
      const apagar = async () => {
        if (html5Qrcode.isScanning) {
          try { await html5Qrcode.stop(); } catch { /* silenciado */ }
        }
        try { html5Qrcode.clear(); } catch { /* silenciado */ }
      };
      apagar();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [escaneando, camaraSeleccionada]);

  return (
    <div className="max-w-7xl mx-auto animate-in fade-in duration-300 pb-28 md:pb-10">

      <style>{`
        #reader video { border-radius: 12px; }
        #reader { border: none !important; background: transparent !important; }
      `}</style>

      <header className="mb-6 md:mb-8 flex items-center gap-3">
        <Scan className="text-[#D4AF37]" size={28} />
        <h1 className="text-2xl md:text-3xl font-black text-white uppercase tracking-wider">
          Auditoría QR
        </h1>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">

        {/* ── COLUMNA 1: ESCÁNER ── */}
        <div className="bg-[#111] border border-white/10 rounded-3xl p-5 md:p-6 shadow-2xl flex flex-col h-fit">
          <h3 className="text-lg md:text-xl font-bold text-white mb-4 text-center border-b border-white/10 pb-4">
            Lector de Código
          </h3>

          <div className="flex-1 flex flex-col justify-center gap-4">

            {escaneando && (
              <div className="flex flex-col gap-3">
                {camaras.length > 1 && (
                  <select
                    value={camaraSeleccionada}
                    onChange={(e) => {
                      setEscaneando(false);
                      setTimeout(() => {
                        setCamaraSeleccionada(e.target.value);
                        setEscaneando(true);
                      }, 300);
                    }}
                    className="bg-[#1a1a1a] text-white border border-white/20 rounded-xl px-3 py-2 text-sm w-full outline-none"
                  >
                    {camaras.map(c => (
                      <option key={c.id} value={c.id}>{c.label || c.id}</option>
                    ))}
                  </select>
                )}
                <div id="reader" className="w-full rounded-xl overflow-hidden border border-white/10" />
                <button
                  onClick={() => setEscaneando(false)}
                  className="text-gray-400 hover:text-white text-sm underline text-center transition-colors"
                >
                  Cancelar
                </button>
              </div>
            )}

            {!escaneando && !cargando && !modoSubida && (
              <div className="flex flex-col gap-3 py-4">
                <button
                  onClick={iniciarEscaner}
                  className="bg-[#D4AF37] hover:bg-[#b5952f] text-black font-black py-3.5 px-6 rounded-xl flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(212,175,55,0.2)] hover:scale-105"
                >
                  <Camera size={20} /> Usar Cámara
                </button>
                <button
                  onClick={() => { setModoSubida(true); inputFileRef.current?.click(); }}
                  className="bg-white/10 hover:bg-white/20 text-white font-bold py-3.5 px-6 rounded-xl flex items-center justify-center gap-2 transition-all border border-white/10"
                >
                  <Upload size={18} /> Subir imagen de ticket
                </button>
              </div>
            )}

            {cargando && !escaneando && (
              <div className="flex flex-col items-center justify-center py-10 gap-3">
                <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-b-4 border-[#D4AF37]" />
                <p className="text-gray-400 text-sm">Analizando código...</p>
              </div>
            )}

            {/* ===============================================================
                ELEMENTO PERMANENTE: Invisible, pero gigante (800x800) para no aplastar el QR
                =============================================================== */}
            <div id="reader-imagen" className="fixed top-[-9999px] left-[-9999px] w-[800px] h-[800px] opacity-0 pointer-events-none -z-10"></div>
            
            <input
              ref={inputFileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={onArchivoSeleccionado}
            />

          </div>

          <p className="text-[11px] md:text-xs text-gray-500 mt-5 text-center px-2">
            Apunta la cámara al código QR del ticket o sube una captura de pantalla.
          </p>
        </div>

        {/* ── COLUMNA 2: RESULTADO ── */}
        <div ref={resultadoRef} className="bg-[#111] border border-white/10 rounded-3xl p-5 md:p-6 shadow-2xl relative overflow-hidden flex flex-col h-fit md:min-h-[400px] scroll-mt-20">
          <h3 className="text-lg md:text-xl font-bold text-white mb-4 text-center border-b border-white/10 pb-4">
            Resultado de Verificación
          </h3>

          {cargando && (
            <div className="flex flex-col justify-center items-center py-16 flex-1">
              <div className="animate-spin rounded-full h-14 w-14 border-t-4 border-b-4 border-[#D4AF37]" />
              <p className="mt-6 text-[#D4AF37] font-black tracking-widest uppercase text-sm animate-pulse">Consultando base de datos...</p>
            </div>
          )}

          {!cargando && !resultado && (
            <div className="flex flex-col justify-center items-center py-16 flex-1 opacity-50">
              <ShieldCheck size={72} className="text-gray-600 mb-6" />
              <p className="text-gray-400 text-center font-medium leading-relaxed">
                Escanea un código QR para<br />verificar su autenticidad.
              </p>
            </div>
          )}

          {!cargando && resultado && (
            <div className="flex flex-col justify-center items-center flex-1">
              {resultado.valido ? (
                <>
                  <div className="bg-green-500/20 p-5 rounded-full mb-5 border border-green-500/30">
                    <CheckCircle size={64} className="text-green-500 drop-shadow-[0_0_15px_rgba(34,197,94,0.5)]" />
                  </div>
                  <h2 className="text-xl md:text-2xl font-black text-green-500 mb-6 text-center tracking-wide">{resultado.mensaje}</h2>
                  <div className="w-full bg-black border border-green-500/30 rounded-2xl p-5 md:p-6 space-y-4">
                    <div className="flex flex-col md:flex-row md:justify-between border-b border-white/5 pb-3 gap-1">
                      <span className="text-gray-500 text-xs font-bold uppercase">Titular:</span>
                      <span className="text-white font-black text-lg md:text-right">{resultado.ticket?.cliente}</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-white/5 pb-3">
                      <span className="text-gray-500 text-xs font-bold uppercase">DNI:</span>
                      <span className="text-white font-bold tracking-widest">{resultado.ticket?.dni}</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-white/5 pb-3">
                      <span className="text-gray-500 text-xs font-bold uppercase">N° Ticket:</span>
                      <span className="text-[#D4AF37] font-black text-xl">{resultado.ticket?.codigo}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500 text-xs font-bold uppercase">Sorteo:</span>
                      <span className="text-white text-right font-medium text-sm">{resultado.ticket?.evento}</span>
                    </div>
                  </div>
                  <button onClick={reiniciar} className="mt-6 bg-white/10 hover:bg-white/20 text-white font-bold py-3 px-8 rounded-xl flex items-center gap-2 transition-all border border-white/10">
                    <RefreshCcw size={18} /> Escanear otro
                  </button>
                </>
              ) : (
                <>
                  <div className="bg-red-500/20 p-5 rounded-full mb-5 border border-red-500/30">
                    <XCircle size={64} className="text-red-500 drop-shadow-[0_0_15px_rgba(239,68,68,0.5)]" />
                  </div>
                  <h2 className="text-2xl md:text-3xl font-black text-red-500 mb-3 text-center tracking-widest">ALERTA</h2>
                  <p className="text-red-400 font-bold text-center mb-6 px-4">{resultado.mensaje}</p>
                  <div className="w-full bg-red-950/30 border-2 border-red-500/30 rounded-2xl p-6 text-center mb-6">
                    <p className="text-red-200 text-sm leading-relaxed">
                      Este código QR no es válido o ha ocurrido un error al leer la imagen. 
                      <strong className="text-red-400 text-lg block mt-2">VERIFICA O INTENTA DE NUEVO.</strong>
                    </p>
                  </div>
                  <button onClick={reiniciar} className="bg-[#D4AF37] hover:bg-[#b5952f] text-black font-black py-3 px-8 rounded-xl flex items-center gap-2 transition-all hover:scale-105">
                    <RefreshCcw size={18} /> Intentar de nuevo
                  </button>
                </>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}