const express = require('express');
const router = express.Router();
// Importamos getFeaturedProducts junto con las demás
const { createProduct, getProductsByEvent, toggleDestacado, getFeaturedProducts, getGanadoresPublicos } = require('../controllers/productController');
const { verifyAdmin } = require('../middleware/adminAuth');
const multer = require('multer');

const upload = multer({ storage: multer.memoryStorage() });

// Rutas de creación y lectura por evento
router.post('/crear', verifyAdmin, upload.single('image'), createProduct);
router.get('/evento/:eventId', getProductsByEvent);

// NUEVA RUTA: Pública para la página de Inicio
router.get('/destacados', getFeaturedProducts);

// NUEVA RUTA: Destacar un premio (Protegida solo para admin)
router.put('/:id/destacar', verifyAdmin, toggleDestacado);

// NUEVA RUTA: Obtener ganadores públicos
router.get('/ganadores', getGanadoresPublicos);

module.exports = router;