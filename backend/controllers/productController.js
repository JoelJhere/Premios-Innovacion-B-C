const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const cloudinary = require('cloudinary').v2;

// Configuración de Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const createProduct = async (req, res) => {
    try {
        const { eventId, name, description } = req.body;
        if (!eventId || !name) return res.status(400).json({ error: "ID de evento y nombre obligatorios" });

        let imageUrl = null;

        if (req.file) {
            const uploadPromise = new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream(
                    { folder: "sorteos_premios" },
                    (error, result) => {
                        if (error) reject(error);
                        else resolve(result);
                    }
                );
                stream.end(req.file.buffer);
            });

            const uploadResult = await uploadPromise;
            imageUrl = uploadResult.secure_url;
        }

        const newProduct = await prisma.product.create({
            data: {
                eventId: parseInt(eventId),
                name, 
                description, 
                imageUrl
            }
        });
        
        res.status(201).json({ mensaje: "Premio agregado con éxito", producto: newProduct });
    } catch (error) {
        console.error("Error al subir imagen o guardar producto:", error);
        res.status(500).json({ error: "Error al registrar el premio" });
    }
};

const getProductsByEvent = async (req, res) => {
    try {
        const { eventId } = req.params;
        const products = await prisma.product.findMany({ where: { eventId: parseInt(eventId) } });
        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ error: "Error al obtener los premios" });
    }
};

// PUT /api/productos/:id/destacar (¡ESTA ES LA QUE FALTABA!)
const toggleDestacado = async (req, res) => {
  try {
    const { id } = req.params;
    const { isFeatured } = req.body; 
    
    const productoActualizado = await prisma.product.update({
      where: { id: parseInt(id) }, 
      data: { isFeatured },
    });
    
    res.status(200).json(productoActualizado);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al cambiar estado destacado" });
  }
};

// GET /api/productos/destacados
const getFeaturedProducts = async (req, res) => {
    try {
        const destacados = await prisma.product.findMany({
            where: { 
                isFeatured: true,
                event: { isActive: true } 
            },
            include: { event: true }, 
            take: 8, 
            orderBy: { createdAt: 'desc' } 
        });
        res.status(200).json(destacados);
    } catch (error) {
        console.error("Error al obtener destacados:", error);
        res.status(500).json({ error: "Error al obtener los premios destacados" });
    }
};

// Agrega esto junto a tus otras funciones en productController.js

const getGanadoresPublicos = async (req, res) => {
    try {
        // Buscamos todos los productos que YA tengan un ticket ganador asignado
        const ganadores = await prisma.product.findMany({
            where: {
                winningTicketId: { not: null }
            },
            include: {
                event: true, // Para sacar la fecha del sorteo
                winningTicket: {
                    include: {
                        order: {
                            include: { customer: true } // Para sacar el nombre del ganador
                        }
                    }
                }
            },
            orderBy: {
                event: { drawDate: 'desc' } // Del sorteo más reciente al más antiguo
            }
        });
        res.status(200).json(ganadores);
    } catch (error) {
        console.error("Error al cargar ganadores:", error);
        res.status(500).json({ error: "Error interno al cargar ganadores" });
    }
};

module.exports = { createProduct, getProductsByEvent, toggleDestacado, getFeaturedProducts, getGanadoresPublicos };