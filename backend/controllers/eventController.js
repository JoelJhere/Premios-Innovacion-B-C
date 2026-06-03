const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const createEvent = async (req, res) => {
    try {
        const { name, drawDate, salesEndDate, description, ticketPrice } = req.body;
        
        // 🛡️ 1. Validación de campos vacíos
        if (!name || !drawDate || !salesEndDate || ticketPrice === undefined) {
            return res.status(400).json({ error: "Faltan campos obligatorios para crear el evento." });
        }

        // 🛡️ 2. Validación de fechas lógicas
        const dateDraw = new Date(drawDate);
        const dateSalesEnd = new Date(salesEndDate);
        
        if (dateDraw <= dateSalesEnd) {
            return res.status(400).json({ error: "La fecha del sorteo en vivo debe ser posterior al cierre de ventas." });
        }

        // 🛡️ 3. Validación de precio
        const price = parseFloat(ticketPrice);
        if (isNaN(price) || price <= 0) {
            return res.status(400).json({ error: "El precio del ticket debe ser un número mayor a 0." });
        }

        const newEvent = await prisma.event.create({
            data: {
                name,
                drawDate: dateDraw,
                salesEndDate: dateSalesEnd,
                description: description || "", // Por si envían la descripción vacía
                ticketPrice: price
            }
        });
        res.status(201).json({ mensaje: "¡Evento creado con éxito!", evento: newEvent });
    } catch (error) {
        console.error("Error al crear evento:", error);
        res.status(500).json({ error: "Error interno al crear el evento" });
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
        console.error("Error al obtener eventos:", error);
        res.status(500).json({ error: "Error al obtener los eventos disponibles" });
    }
};

// Archivar o Desarchivar un evento (Soft Delete)
const toggleEventStatus = async (req, res) => {
    try {
        // 🛡️ 4. Validación de ID válido
        const eventId = parseInt(req.params.id);
        if (isNaN(eventId)) {
            return res.status(400).json({ error: "El ID del evento no es válido." });
        }
        
        // Buscamos el evento actual para ver su estado
        const eventoActual = await prisma.event.findUnique({
            where: { id: eventId }
        });

        if (!eventoActual) {
            return res.status(404).json({ error: "Evento no encontrado" });
        }

        // Lo actualizamos al estado contrario (Si es true pasa a false, y viceversa)
        const eventoActualizado = await prisma.event.update({
            where: { id: eventId },
            data: { isActive: !eventoActual.isActive }
        });

        res.status(200).json({ 
            mensaje: eventoActualizado.isActive ? "Sorteo reactivado" : "Sorteo archivado",
            evento: eventoActualizado 
        });
    } catch (error) {
        console.error("Error al archivar evento:", error);
        res.status(500).json({ error: "Error interno al cambiar el estado del evento" });
    }
};

module.exports = { createEvent, getEvents, toggleEventStatus };