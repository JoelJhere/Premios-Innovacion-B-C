const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// 🛡️ ESCUDO 1: Validación Estricta de IDs (Solo números puros, sin letras ocultas)
const isValidId = (id) => {
    if (!id) return null;
    const strId = String(id).trim();
    if (!/^\d+$/.test(strId)) return null; // OWASP: Rechaza "123Hacked"
    const parsed = parseInt(strId, 10);
    return parsed > 0 ? parsed : null;
};

// 1. Ver la lista de participantes de un evento
const getParticipants = async (req, res) => {
    try {
        const eventId = isValidId(req.params.eventId);
        if (!eventId) return res.status(400).json({ error: "ID de evento inválido." });

        const orders = await prisma.order.findMany({
            where: { 
                status: { in: ["APROBADO", "PAGADO"] },
                eventId: eventId 
            },
            include: {
                customer: true,
                event: true,  
                tickets: true
            }
        });
        res.status(200).json(orders);
    } catch (error) {
        console.error("Error en getParticipants:", error.message);
        res.status(500).json({ error: "Error al obtener los participantes" });
    }
};

// ==========================================
// MÓDULO DE IMPRESIÓN (BLINDADO)
// ==========================================

// 2. Obtener todos los tickets de un evento para el panel
const getTicketsByEvent = async (req, res) => {
    try {
        const eventId = isValidId(req.params.eventId);
        if (!eventId) return res.status(400).json({ error: "ID de evento inválido." });
        
        const tickets = await prisma.ticket.findMany({
            where: {
                order: {
                    is: {
                        status: "APROBADO",
                        eventId: eventId 
                    }
                }
            },
            include: {
                order: {
                    include: {
                        customer: true,
                        event: true 
                    }
                }
            },
            orderBy: { id: 'desc' } 
        });

        res.status(200).json(tickets);
    } catch (error) {
        console.error("Error en getTicketsByEvent:", error.message);
        res.status(500).json({ error: "Error interno al obtener los tickets." });
    }
};

// 3. Confirmar que los tickets se imprimieron correctamente
const markTicketsAsPrinted = async (req, res) => {
    try {
        const { ticketIds } = req.body;
        
        if (!Array.isArray(ticketIds) || ticketIds.length === 0) {
            return res.status(400).json({ error: "Datos inválidos. Se esperaba una lista de tickets." });
        }

        // 🛡️ ESCUDO OWASP DoS: Evitamos que envíen millones de IDs para colapsar la RAM
        if (ticketIds.length > 500) {
            return res.status(400).json({ error: "Límite excedido. Máximo 500 tickets por lote." });
        }

        const validTicketIds = ticketIds.map(id => parseInt(id, 10)).filter(id => !isNaN(id));

        if (validTicketIds.length === 0) {
            return res.status(400).json({ error: "Ningún ID de ticket válido proporcionado." });
        }

        await prisma.ticket.updateMany({
            where: { id: { in: validTicketIds } },
            data: { isPrinted: true }
        });

        res.status(200).json({ mensaje: "Tickets confirmados y marcados como impresos." });
    } catch (error) {
        console.error("Error confirmando impresión:", error.message);
        res.status(500).json({ error: "Error al marcar los tickets como impresos" });
    }
};

// 4. Revertir un ticket a "Pendiente"
const revertTicketPrint = async (req, res) => {
    try {
        const ticketId = isValidId(req.params.ticketId);
        if (!ticketId) return res.status(400).json({ error: "ID de ticket inválido." });

        await prisma.ticket.update({
            where: { id: ticketId },
            data: { isPrinted: false }
        });

        res.status(200).json({ mensaje: "Ticket devuelto a la cola de impresión" });
    } catch (error) {
        console.error("Error revirtiendo impresión:", error.message);
        res.status(500).json({ error: "Error al revertir el estado del ticket" });
    }
};

// 5. Validar un Ticket mediante su Hash del QR (Antifraude)
const validarTicketQr = async (req, res) => {
    try {
        const { hash } = req.params;

        if (!hash || typeof hash !== 'string' || hash.length > 100) {
            return res.status(400).json({ valido: false, mensaje: "Hash inválido" });
        }

        const ticket = await prisma.ticket.findUnique({
            where: { securityHash: hash },
            include: {
                order: {
                    include: { customer: true, event: true }
                }
            }
        });

        if (!ticket) {
            return res.status(404).json({ valido: false, mensaje: "❌ TICKET FALSO O NO REGISTRADO" });
        }

        if (ticket.order.status !== "APROBADO") {
            return res.status(400).json({ 
                valido: false, 
                mensaje: `⚠️ TICKET INVÁLIDO (Estado de compra: ${ticket.order.status})` 
            });
        }

        res.status(200).json({
            valido: true,
            mensaje: "✅ TICKET OFICIAL VERIFICADO",
            ticket: {
                codigo: ticket.ticketCode,
                evento: ticket.order.event.name,
                cliente: ticket.order.customer.fullName,
                dni: ticket.order.customer.dni,
                fechaCompra: ticket.createdAt
            }
        });

    } catch (error) {
        console.error("Error validando QR:", error.message);
        res.status(500).json({ error: "Error interno al validar el ticket" });
    }
};

// ==========================================
// MÓDULO DE GANADORES (INTEGRIDAD ACID Y LÓGICA DE NEGOCIOS)
// ==========================================

// 6. Obtener los premios de un evento
const getPremiosConGanadores = async (req, res) => {
    try {
        const eventId = isValidId(req.params.eventId);
        if (!eventId) return res.status(400).json({ error: "ID de evento inválido." });

        const premios = await prisma.product.findMany({
            where: { eventId: eventId },
            include: {
                winningTicket: {
                    include: {
                        order: { include: { customer: true } }
                    }
                }
            }
        });
        res.status(200).json(premios);
    } catch (error) {
        console.error("Error al cargar premios:", error.message);
        res.status(500).json({ error: "Error al cargar los premios" });
    }
};

// 7. Asignar un ticket ganador a un premio
const asignarGanador = async (req, res) => {
    try {
        const productoId = isValidId(req.params.productoId);
        const ticketId = isValidId(req.body.ticketId);

        if (!productoId || !ticketId) return res.status(400).json({ error: "Datos inválidos." });

        await prisma.$transaction(async (tx) => {
            // 🛡️ ESCUDO LÓGICO: Validar que el premio exista y esté vacante
            const premio = await tx.product.findUnique({ where: { id: productoId } });
            if (!premio) throw new Error("El premio especificado no existe.");
            if (premio.winningTicketId) throw new Error("Este premio ya tiene un ganador asignado.");

            // 🛡️ ESCUDO LÓGICO: Validar que el ticket exista y NO sea ganador de OTRA cosa
            const ticket = await tx.ticket.findUnique({ where: { id: ticketId } });
            if (!ticket) throw new Error("El ticket especificado no existe.");
            if (ticket.isWinner) throw new Error("¡Este ticket ya fue declarado ganador de otro premio!");

            await tx.product.update({
                where: { id: productoId },
                data: { winningTicketId: ticketId }
            });

            await tx.ticket.update({
                where: { id: ticketId },
                data: { isWinner: true }
            });
        });

        res.status(200).json({ mensaje: "Ganador registrado exitosamente" });
    } catch (error) {
        console.error("Error al asignar ganador:", error.message);
        // OWASP: Manejo de errores preciso (Si es nuestra validación es 400, si no 500)
        const isClientError = error.message.includes("no existe") || error.message.includes("ya");
        res.status(isClientError ? 400 : 500).json({ error: isClientError ? error.message : "Error interno al asignar ganador" });
    }
};

// 8. Quitar el ganador
const quitarGanador = async (req, res) => {
    try {
        const productoId = isValidId(req.params.productoId);
        if (!productoId) return res.status(400).json({ error: "ID de premio inválido." });

        await prisma.$transaction(async (tx) => {
            const premio = await tx.product.findUnique({ where: { id: productoId } });
            
            if (premio && premio.winningTicketId) {
                await tx.ticket.update({
                    where: { id: premio.winningTicketId },
                    data: { isWinner: false }
                });
            }

            await tx.product.update({
                where: { id: productoId },
                data: { winningTicketId: null }
            });
        });

        res.status(200).json({ mensaje: "Ganador removido correctamente" });
    } catch (error) {
        console.error("Error al remover ganador:", error.message);
        res.status(500).json({ error: "Error interno al remover ganador" });
    }
};

// ==========================================
// CONTROLADOR DE MÉTRICAS (PROTEGIDO)
// ==========================================
const getDashboardMetrics = async (req, res) => {
    try {
        const { inicio, fin } = req.query;
        let filtroFecha = {};

        if (inicio && fin) {
            const dateInicio = new Date(`${inicio}T00:00:00.000Z`);
            const dateFin = new Date(`${fin}T23:59:59.999Z`);
            
            if (isNaN(dateInicio.getTime()) || isNaN(dateFin.getTime())) {
                return res.status(400).json({ error: "Formato de fechas inválido." });
            }

            filtroFecha = {
                createdAt: {
                    gte: dateInicio,
                    lte: dateFin
                }
            };
        }

        const whereOrdenes = {
            status: 'APROBADO',
            ...filtroFecha
        };

        const [ingresos, ticketsVendidos, totalClientes, sorteosActivos, ultimasVentas, ordenesParaGrafico] = await Promise.all([
            prisma.order.aggregate({ _sum: { totalPrice: true }, where: whereOrdenes }),
            prisma.order.aggregate({ _sum: { quantity: true }, where: whereOrdenes }),
            prisma.customer.count(),
            prisma.event.count({ where: { isActive: true } }),
            prisma.order.findMany({
                where: whereOrdenes,
                take: 10,
                orderBy: { createdAt: 'desc' },
                include: { customer: { select: { fullName: true } } }
            }),
            prisma.order.findMany({
                where: whereOrdenes,
                orderBy: { createdAt: 'asc' },
                select: { createdAt: true, totalPrice: true }
            })
        ]);

        const ventasAgrupadas = {};
        ordenesParaGrafico.forEach(orden => {
            const etiquetaFecha = new Date(orden.createdAt).toLocaleDateString('es-PE', {
                timeZone: 'America/Lima',
                day: '2-digit', month: 'short'
            });
            ventasAgrupadas[etiquetaFecha] = (ventasAgrupadas[etiquetaFecha] || 0) + orden.totalPrice;
        });

        let datosGraficoReal = Object.keys(ventasAgrupadas).map(fecha => ({
            nombre: fecha,
            ventas: ventasAgrupadas[fecha]
        }));

        if (datosGraficoReal.length === 0) {
            datosGraficoReal = [{ nombre: 'Sin ventas', ventas: 0 }];
        }

        res.status(200).json({
            ingresosTotales: ingresos._sum.totalPrice || 0,
            ticketsVendidos: ticketsVendidos._sum.quantity || 0,
            totalClientes,
            sorteosActivos,
            ultimasVentas,
            graficoReal: datosGraficoReal
        });

    } catch (error) {
        console.error("Error detallado en métricas:", error.message);
        res.status(500).json({ error: "Error interno al calcular estadísticas" });
    }
};

// ==========================================
// MÓDULO CRM (CLIENTES) LÍMITE DE PROTECCIÓN
// ==========================================
const getClientesCRM = async (req, res) => {
    try {
        const clientes = await prisma.customer.findMany({
            take: 3000, 
            include: {
                orders: {
                    where: { status: 'APROBADO' },
                    select: { quantity: true, totalPrice: true }
                }
            },
            orderBy: { createdAt: 'desc' } 
        });

        const clientesData = clientes.map(c => {
            const totalTickets = c.orders.reduce((sum, order) => sum + order.quantity, 0);
            const totalGastado = c.orders.reduce((sum, order) => sum + order.totalPrice, 0);
            
            return {
                id: c.id,
                dni: c.dni,
                fullName: c.fullName,
                phone: c.phone,
                email: c.email,
                isGuest: c.isGuest,
                createdAt: c.createdAt,
                totalTickets,
                totalGastado
            };
        });

        res.status(200).json(clientesData);

    } catch (error) {
        console.error("Error al obtener clientes CRM:", error.message);
        res.status(500).json({ error: "Error al cargar la base de clientes" });
    }
};

module.exports = {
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
};