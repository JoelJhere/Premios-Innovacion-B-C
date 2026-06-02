import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // Esto reemplaza al 0.0.0.0 de Next.js para poder probar en tu celular
    port: 5173, // Puerto por defecto de Vite
  }
})