const express = require('express');
const router = express.Router();
const { 
    getParticipants, 
    getTicketsByEvent, 
    markTicketsAsPrinted, 
    revertTicketPrint,
    validarTicketQr,
    getPremiosConGanadores,
    asignarGanador,
    quitarGanador,
    getDashboardMetrics,
    getClientesCRM
} = require('../controllers/adminController');
const { verifyAdmin } = require('../middleware/adminAuth');

router.get('/participantes/:eventId', verifyAdmin, getParticipants);

// ---------------------------------------------------
// RUTAS DEL PANEL DE IMPRESIÓN
// ---------------------------------------------------
router.put('/tickets/marcar-impresos', verifyAdmin, markTicketsAsPrinted);
router.put('/tickets/revertir-impresion/:ticketId', verifyAdmin, revertTicketPrint);
router.get('/tickets/validar/:hash', verifyAdmin, validarTicketQr);
router.get('/tickets/:eventId', verifyAdmin, getTicketsByEvent);

// ---------------------------------------------------
// RUTAS PARA EL PANEL DE GANADORES
// ---------------------------------------------------
router.get('/premios/:eventId/ganadores', verifyAdmin, getPremiosConGanadores);
router.put('/premios/:productoId/asignar-ganador', verifyAdmin, asignarGanador);
router.put('/premios/:productoId/quitar-ganador', verifyAdmin, quitarGanador);

// ---------------------------------------------------
// RUTAS DE MÉTRICAS Y CRM
// ---------------------------------------------------
router.get('/metrics', verifyAdmin, getDashboardMetrics);
router.get('/clientes', verifyAdmin, getClientesCRM);

module.exports = router;