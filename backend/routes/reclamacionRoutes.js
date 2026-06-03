const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const { procesarReclamo } = require('../controllers/reclamacionController');


const reclamoLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hora
    max: 5, // Máximo 5 reclamos por IP cada hora
    message: { error: "Has alcanzado el límite de envíos. Por favor, intenta más tarde." },
    standardHeaders: true,
    legacyHeaders: false,
});

// Ruta pública (Cualquiera puede enviar un reclamo)
router.post('/', reclamoLimiter, procesarReclamo);

module.exports = router;