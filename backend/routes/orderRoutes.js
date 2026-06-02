const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit'); // 🛡️ Importamos la herramienta de seguridad
const { processPurchase, getOrders, updateOrderStatus } = require('../controllers/orderController');
const { verifyAdmin } = require('../middleware/adminAuth'); 

// 🛡️ ESCUDO ANTI-BOTS Y SPAM: Límite estricto solo para la ruta de compras
const purchaseLimiter = rateLimit({
    windowMs: 5 * 60 * 1000, // Bloque de tiempo: 5 minutos
    max: 10, // Máximo 10 intentos de compra por IP cada 5 minutos
    message: { error: "Demasiados intentos de compra desde este dispositivo. Por favor, espera 5 minutos para volver a intentarlo." },
    standardHeaders: true, 
    legacyHeaders: false,
});

// ==========================================
// RUTAS PÚBLICAS
// ==========================================
router.post('/comprar', purchaseLimiter, processPurchase); 

// ==========================================
// RUTAS PROTEGIDAS (Solo Administrador)
// ==========================================
router.get('/', verifyAdmin, getOrders);

// El controlador (orderController) ya tiene la validación de que :id sea un número
router.put('/:id/estado', verifyAdmin, updateOrderStatus);

module.exports = router;