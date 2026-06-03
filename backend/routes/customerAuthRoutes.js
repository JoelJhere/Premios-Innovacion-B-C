const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit'); // 🛡️ Importamos la protección

const { register, login, getProfile, recuperarPassword, cambiarPassword } = require('../controllers/customerAuthController');
const { verifyCustomer } = require('../middleware/customerAuth');

// 🛡️ ESCUDO: Evita que bots saturen tu Gmail o intenten adivinar contraseñas de clientes
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 10, // Máximo 10 intentos por IP en ese tiempo
    message: { error: "Demasiados intentos. Por seguridad, por favor espera 15 minutos." },
    standardHeaders: true,
    legacyHeaders: false,
});

// Rutas Públicas (Protegidas por el limitador)
router.post('/registro', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/recuperar-password', authLimiter, recuperarPassword);

// Rutas Protegidas (Requieren Token / Sesión iniciada)
router.get('/perfil', verifyCustomer, getProfile);
router.put('/cambiar-password', verifyCustomer, cambiarPassword);

module.exports = router;