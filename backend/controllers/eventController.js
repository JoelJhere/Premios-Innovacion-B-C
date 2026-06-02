const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const createEvent = async (req, res) => {
    try {
        // Recibimos los nuevos campos exactos del frontend
        const { name, drawDate, salesEndDate, description, ticketPrice } = req.body;
        
        const newEvent = await prisma.event.create({
            data: {
                name,
                drawDate: new Date(drawDate),       // Fecha del evento en vivo
                salesEndDate: new Date(salesEndDate), // Cierre de ventas
                description,
                ticketPrice: parseFloat(ticketPrice)
            }
        });
        res.status(201).json({ mensaje: "¡Evento creado con éxito!", evento: newEvent });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error al crear el evento" });
    }
};

const getEvents = async (req, res) => {
    try {
        const events = await prisma.event.findMany({
            include: { products: true }, // Trae todos los premios anidados
            orderBy: { createdAt: 'desc' } // Los más nuevos primero
        });
        res.status(200).json(events);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error al obtener eventos" });
    }
};

// Archivar o Desarchivar un evento (Soft Delete)
const toggleEventStatus = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Buscamos el evento actual para ver su estado
        const eventoActual = await prisma.event.findUnique({
            where: { id: parseInt(id) }
        });

        if (!eventoActual) {
            return res.status(404).json({ error: "Evento no encontrado" });
        }

        // Lo actualizamos al estado contrario (Si es true pasa a false, y viceversa)
        const eventoActualizado = await prisma.event.update({
            where: { id: parseInt(id) },
            data: { isActive: !eventoActual.isActive }
        });

        res.status(200).json({ 
            mensaje: eventoActualizado.isActive ? "Sorteo reactivado" : "Sorteo archivado",
            evento: eventoActualizado 
        });
    } catch (error) {
        console.error("Error al archivar evento:", error);
        res.status(500).json({ error: "Error al cambiar el estado del evento" });
    }
};

module.exports = { createEvent, getEvents, toggleEventStatus };