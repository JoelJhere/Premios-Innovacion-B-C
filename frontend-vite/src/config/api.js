// src/config/api.js

// 1. En producción, usará la variable de entorno de tu servidor (ej. Vercel o Render)
// 2. En desarrollo, detectará automáticamente si estás en 'localhost' o en la IP de tu celular
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';