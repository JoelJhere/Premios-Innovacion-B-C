const express = require('express');
const router = express.Router();
const { procesarReclamo } = require('../controllers/reclamacionController');

// Ruta pública (Cualquiera puede enviar un reclamo)
router.post('/', procesarReclamo);

module.exports = router;