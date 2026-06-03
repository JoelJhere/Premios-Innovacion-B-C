const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const helmet = require('helmet'); // 🛡️ ESCUDO 1: Protege cabeceras HTTP
const rateLimit = require('express-rate-limit'); // 🛡️ ESCUDO 2: Previene ataques DDoS

const app = express();

// 🛡️ CRÍTICO PARA VPS CON NGINX: Asegura que el Rate-Limit lea la IP real del usuario y no bloquee a todos.
app.set('trust proxy', 1);

// --- 1. MIDDLEWARES DE SEGURIDAD GLOBAL ---

// 🛡️ HELMET CORREGIDO: Permite conexiones desde otros dominios (Vercel) manteniendo la protección XSS y ocultando tecnología
app.use(helmet({ crossOriginResourcePolicy: false }));

// Limita a 500 peticiones cada 15 minutos por IP (Subido para evitar bloquear a usuarios legítimos que navegan mucho)
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, 
    max: 500, 
    message: { error: "Demasiadas peticiones desde esta IP. Por favor, intenta de nuevo más tarde." },
    standardHeaders: true,
    legacyHeaders: false,
});
// Aplicamos el límite a todas las rutas de la API
app.use('/api/', limiter);

// --- 2. CONFIGURACIÓN ESTRICTA DE CORS ---
// Aquí pones SOLO las URLs que tienen permiso para hablar con tu base de datos
const origenesPermitidos = [
    'http://localhost:5173', // Frontend en tu PC
    'http://192.168.1.X:5173', // 👈 CAMBIA LA X por la IP local de tu PC para probar en tu celular
    'https://premios-innovacion-b-c.vercel.app', // 👈 ⚠️ ¡CRÍTICO! REEMPLAZA ESTO POR LA URL EXACTA QUE TE DIO VERCEL
    'https://innovacionbc.com', // Tu dominio de producción principal
    'https://www.innovacionbc.com',
    'https://premiosinnovacion.com',    
    'https://www.premiosinnovacion.com'
];

app.use(cors({
    origin: function (origin, callback) {
        // Permitimos si el origen está en la lista, o si no hay origen (ej. Postman o el propio backend)
        if (!origin || origenesPermitidos.includes(origin)) {
            callback(null, true);
        } else {
            console.error(`[Seguridad] Bloqueado por CORS intento desde: ${origin}`);
            callback(new Error('No autorizado por CORS'));
        }
    },
    credentials: true 
}));

// --- 3. PROCESAMIENTO DE DATOS (Con límites de peso) ---
app.use(express.json({ limit: '2mb' })); // 🛡️ ESCUDO 3: Evita saturación de memoria RAM
app.use(cookieParser());

// --- 4. IMPORTAR RUTAS ---
const eventRoutes = require('./routes/eventRoutes');
const orderRoutes = require('./routes/orderRoutes');
const productRoutes = require('./routes/productRoutes');
const adminRoutes = require('./routes/adminRoutes');
const adminAuthRoutes = require('./routes/adminAuthRoutes');
const customerAuthRoutes = require('./routes/customerAuthRoutes');
const reclamacionRoutes = require('./routes/reclamacionRoutes');

// --- 5. USAR RUTAS ---
app.use('/api/eventos', eventRoutes);
app.use('/api/ordenes', orderRoutes);
app.use('/api/productos', productRoutes);
app.use('/api/reclamaciones', reclamacionRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admin-auth', adminAuthRoutes);
app.use('/api/clientes', customerAuthRoutes);

// --- 6. MANEJO GLOBAL DE ERRORES ---
// 🛡️ ESCUDO 4: Si ocurre un error fatal, no le enviaremos el código fuente al usuario
app.use((err, req, res, next) => {
    console.error(`[Error Global]:`, err.message);
    if (err.message === 'No autorizado por CORS') {
        return res.status(403).json({ error: "Acceso denegado." });
    }
    res.status(500).json({ error: "Ocurrió un error interno en el servidor." });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`✅ Servidor corriendo en el puerto ${PORT}`);
    console.log(`🛡️  Seguridad Helmet y Rate-Limit activadas.`);
});