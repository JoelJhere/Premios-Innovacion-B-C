const express = require('express');
const router = express.Router();

// 1. Importamos cambiarPassword
const { register, login, getProfile, recuperarPassword, cambiarPassword } = require('../controllers/customerAuthController');
const { verifyCustomer } = require('../middleware/customerAuth');

// Rutas Públicas
router.post('/registro', register);
router.post('/login', login);
router.post('/recuperar-password', recuperarPassword);

// Rutas Protegidas (Requieren Token / Sesión iniciada)
router.get('/perfil', verifyCustomer, getProfile);

// 2. Nueva ruta protegida para cambiar la contraseña (usamos PUT porque estamos actualizando un dato)
router.put('/cambiar-password', verifyCustomer, cambiarPassword);

module.exports = router;