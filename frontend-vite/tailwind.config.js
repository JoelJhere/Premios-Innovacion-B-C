/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        sorteo: {
          black: '#0A0A0A',      // El fondo negro del óvalo
          gold: '#D4AF37',       // El dorado de las letras "innovación B&C"
          goldLight: '#FCEB9C',  // Un dorado más brillante para efectos al pasar el mouse
          blueLight: '#7DD3FC',  // El celeste de las gotas claras
          blueDark: '#1D4ED8',   // El azul de las gotas oscuras
        }
      }
    },
  },
  plugins: [],
};