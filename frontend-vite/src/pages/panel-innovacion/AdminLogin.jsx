import { useState } from 'react';
import { Lock, Mail, Key, ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../../config/api';

export default function AdminLogin() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate(); 

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // 1. Agregamos el /api explícitamente a la ruta por si tu API_URL no lo tiene
      const response = await fetch(`${API_URL}/api/admin-auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email, password: formData.password }),
        credentials: 'include', // 2. OBLIGATORIO DESCOMENTAR ESTO para recibir la cookie
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error || 'Error al iniciar sesión');

      localStorage.setItem('Token', 'true');

      alert('Login Exitoso. Redirigiendo al Dashboard...');
      navigate('/dashboard'); 

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-black flex items-center justify-center p-4 md:p-8 relative overflow-hidden">
      <div className="absolute inset-0 z-0 opacity-30 md:opacity-20 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-[#D4AF37]/20 via-black to-black"></div>
      </div>

      <div className="bg-[#0a0a0a] border border-white/10 rounded-[2rem] p-6 sm:p-8 md:p-12 w-full max-w-md relative z-10 shadow-[0_0_50px_rgba(212,175,55,0.05)]">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-[#D4AF37]/10 p-4 rounded-full mb-5 border border-[#D4AF37]/20">
            <Lock size={32} className="text-[#D4AF37]" />
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-white uppercase tracking-widest text-center">
            Acceso <span className="text-[#D4AF37]">Restringido</span>
          </h1>
        </div>

        <form onSubmit={handleLogin} className="space-y-5 md:space-y-6">
          <div className="space-y-2">
            <label className="text-[11px] md:text-xs font-bold text-gray-400 uppercase tracking-wider">Correo Autorizado</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Mail size={18} className="text-[#D4AF37]/50" />
              </div>
              <input 
                type="email" 
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full bg-[#111] border border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-white text-sm md:text-base focus:border-[#D4AF37] focus:outline-none"
                placeholder="admin@innovacionbyc.com"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[11px] md:text-xs font-bold text-gray-400 uppercase tracking-wider">Contraseña de Seguridad</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Key size={18} className="text-[#D4AF37]/50" />
              </div>
              <input 
                type="password" 
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                className="w-full bg-[#111] border border-white/10 rounded-xl py-3.5 pl-12 pr-4 text-white text-sm md:text-base focus:border-[#D4AF37] focus:outline-none"
                placeholder="••••••••••••"
              />
            </div>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/50 text-red-500 text-xs md:text-sm p-3.5 rounded-xl flex items-center gap-3 font-medium">
              <ShieldAlert size={18} className="shrink-0" />
              {error}
            </div>
          )}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-[#D4AF37] hover:bg-[#B8860B] text-black font-black uppercase tracking-wide py-4 rounded-xl transition-all disabled:opacity-50 flex justify-center items-center gap-2 mt-2"
          >
            {loading ? 'Verificando...' : 'Ingresar al Panel'}
          </button>
        </form>
      </div>
    </main>
  );
}