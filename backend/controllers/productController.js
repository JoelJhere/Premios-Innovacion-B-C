const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const createProduct = async (req, res) => {
    try {
        const { eventId, name, description, isReferential } = req.body;
        
        // Validamos que los datos existan y que eventId sea un número válido
        if (!eventId || !name) return res.status(400).json({ error: "ID de evento y nombre obligatorios" });
        
        const parsedEventId = parseInt(eventId);
        if (isNaN(parsedEventId)) return res.status(400).json({ error: "El ID del evento no es válido" });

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
                eventId: parsedEventId,
                name, 
                description, 
                imageUrl,
                isReferential: isReferential === "true" // Convertimos a booleano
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
        const parsedId = parseInt(eventId);
        if (isNaN(parsedId)) return res.status(400).json({ error: "ID de evento inválido" });

        const products = await prisma.product.findMany({ where: { eventId: parsedId } });
        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ error: "Error al obtener los premios" });
    }
};

const toggleDestacado = async (req, res) => {
  try {
    const { id } = req.params;
    const { isFeatured } = req.body; 
    
    const parsedId = parseInt(id);
    if (isNaN(parsedId)) return res.status(400).json({ error: "ID de producto inválido" });

    const productoActualizado = await prisma.product.update({
      where: { id: parsedId }, 
      data: { isFeatured },
    });
    
    res.status(200).json(productoActualizado);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al cambiar estado destacado" });
  }
};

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

const getGanadoresPublicos = async (req, res) => {
    try {
        const ganadores = await prisma.product.findMany({
            where: {
                winningTicketId: { not: null }
            },
            include: {
                event: true, 
                winningTicket: {
                    include: {
                        order: {
                            include: { 
                                // 🛡️ CRÍTICO: Protegemos la privacidad exponiendo SOLO el nombre
                                customer: {
                                    select: {
                                        fullName: true
                                    }
                                } 
                            } 
                        }
                    }
                }
            },
            orderBy: {
                event: { drawDate: 'desc' } 
            }
        });
        res.status(200).json(ganadores);
    } catch (error) {
        console.error("Error al cargar ganadores:", error);
        res.status(500).json({ error: "Error interno al cargar ganadores" });
    }
};

module.exports = { createProduct, getProductsByEvent, toggleDestacado, getFeaturedProducts, getGanadoresPublicos };