const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit'); // 🛡️ ESCUDO: Herramienta de límite
const { adminLogin, adminLogout } = require('../controllers/adminAuthController');

// ==========================================
// ESCUDOS DE SEGURIDAD (OWASP A07)
// ==========================================

// 🛡️ ESCUDO ANTI-FUERZA BRUTA: Bloquea intentos masivos de adivinar la contraseña
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // Bloque de tiempo: 15 minutos
    max: 5, // Máximo 5 intentos de login por IP cada 15 minutos
    message: { error: "Demasiados intentos de inicio de sesión. Por seguridad, tu IP ha sido bloqueada temporalmente. Intenta en 15 minutos." },
    standardHeaders: true,
    legacyHeaders: false,
});

// ==========================================
// RUTAS DE AUTENTICACIÓN
// ==========================================

// Ruta para iniciar sesión: POST /api/admin-auth/login
// ✅ Protegida contra fuerza bruta y colapso de CPU
router.post('/login', loginLimiter, adminLogin);

// Ruta para cerrar sesión: POST /api/admin-auth/logout
router.post('/logout', adminLogout);

module.exports = router;