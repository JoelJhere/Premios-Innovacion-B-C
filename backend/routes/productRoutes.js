const express = require('express');
const router = express.Router();
const { createProduct, getProductsByEvent, toggleDestacado, getFeaturedProducts, getGanadoresPublicos } = require('../controllers/productController');
const { verifyAdmin } = require('../middleware/adminAuth');
const multer = require('multer');

const upload = multer({ storage: multer.memoryStorage() });

// ⚠️ 1. RUTAS ESTÁTICAS PRIMERO (Evita que sean capturadas por las dinámicas)
router.post('/crear', verifyAdmin, upload.single('image'), createProduct);
router.get('/destacados', getFeaturedProducts);
router.get('/ganadores', getGanadoresPublicos);

// ⚠️ 2. RUTAS DINÁMICAS DESPUÉS
router.get('/evento/:eventId', getProductsByEvent);
router.put('/:id/destacar', verifyAdmin, toggleDestacado);

module.exports = router;