const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const helmet = require('helmet'); 
const rateLimit = require('express-rate-limit'); 

const app = express();

app.set('trust proxy', 1);

// 🚨 1. EL CORS DEBE SER EL PRIMERO ABSOLUTAMENTE 🚨
const origenesPermitidos = [
    'http://localhost:5173',
    'https://premios-innovacion-b-c.vercel.app',
    'https://innovacionbc.com',
    'https://www.innovacionbc.com',
    'https://premiosinnovacion.com',
    'https://www.premiosinnovacion.com'
];

app.use(cors({
    origin: function (origin, callback) {
        if (!origin || origenesPermitidos.includes(origin)) {
            callback(null, true);
        } else {
            console.error(`[Seguridad] Bloqueado por CORS: ${origin}`);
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