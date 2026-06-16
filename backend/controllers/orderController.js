const { PrismaClient } = require('@prisma/client');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const prisma = new PrismaClient();

const fs = require('fs');
const FormData = require('form-data');
const { generarPdfTickets } = require('../utils/pdfGenerator');

// ─────────────────────────────────────────────────────────────────────────────
// CONFIGURACIÓN DE NODEMAILER (BREVO)
// ─────────────────────────────────────────────────────────────────────────────
const transporter = nodemailer.createTransport({
    host: 'smtp-relay.brevo.com',
    port: 465,              
    secure: true,           
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    },
    family: 4   
});

// ─────────────────────────────────────────────────────────────────────────────
// FUNCIÓN AUXILIAR: Enviar Correo de Aprobación
// ─────────────────────────────────────────────────────────────────────────────
const sendApprovalEmail = async (order, customer, event, tickets) => {
    if (!customer.email) return; 

    // 👇 1. Formateamos la fecha del sorteo dinámicamente en formato Perú
    const fechaSorteoFormateada = new Date(event.drawDate).toLocaleString('es-PE', { 
        day: 'numeric', 
        month: 'long', 
        year: 'numeric',
        hour: '2-digit', 
        minute: '2-digit', 
        hour12: true 
    });

    try {
        let ticketsHtml = tickets.map((t, index) => `
            <div style="background-color: #111111; border: 1px solid #d4af37; border-radius: 16px; margin-bottom: 24px; overflow: hidden; color: #ffffff; font-family: sans-serif;">
                <div style="background-color: rgba(212, 175, 55, 0.1); padding: 20px; text-align: center; border-bottom: 1px dashed rgba(255,255,255,0.2);">
                    <span style="font-size: 11px; color: #d4af37; letter-spacing: 2px; text-transform: uppercase; font-weight: bold;">Ticket Oficial ${index + 1} de ${tickets.length}</span>
                    <h2 style="font-size: 46px; margin: 10px 0 0 0; color: #ffffff;">${t.ticketCode}</h2>
                </div>
                <div style="padding: 24px; text-align: center; background-color: #161616;">
                    <div style="background-color: #ffffff; padding: 12px; border-radius: 12px; display: inline-block; margin-bottom: 10px;">
                        <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${t.securityHash}" alt="QR" style="width: 140px; height: 140px; display: block;" />
                    </div>
                    <p style="font-family: monospace; color: #888888; font-size: 12px; margin: 0 0 20px 0;">HASH: ${t.securityHash}</p>
                    <div style="text-align: left; border-top: 1px solid rgba(255,255,255,0.1); padding-top: 15px; font-size: 14px;">
                        <table style="width: 100%; color: #aaaaaa;">
                            <tr>
                                <td style="padding-bottom: 8px;">Titular:</td>
                                <td style="text-align: right; color: #ffffff; font-weight: bold; text-transform: uppercase; padding-bottom: 8px;">${customer.fullName}</td>
                            </tr>
                            <tr>
                                <td>DNI:</td>
                                <td style="text-align: right; color: #ffffff; font-weight: bold;">${customer.dni}</td>
                            </tr>
                        </table>
                    </div>
                </div>
            </div>
        `).join('');

        const mailOptions = {
            // 👇 1. Tu correo corporativo oficial y blindado
            from: `"Sorteos Innovación B&C" <ventas@premiosinnovacion.com>`, 
            to: customer.email,
            // 👇 Quemamos el correo para asegurarnos de que recibas las copias
            bcc: "bcinnovacion1@gmail.com", 
            replyTo: "bcinnovacion1@gmail.com", 
            subject: `✅ ¡Pago Aprobado! Tus tickets oficiales para: ${event.name}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #0a0a0a; color: #ffffff;">
                    <div style="background-color: #111111; padding: 30px 20px; text-align: center; border-bottom: 2px solid #d4af37;">
                        <h1 style="margin: 0; color: #d4af37; font-size: 24px; text-transform: uppercase; letter-spacing: 1px;">¡Compra Verificada!</h1>
                    </div>
                    <div style="padding: 30px 20px;">
                        <p style="font-size: 16px; color: #cccccc;">Hola <strong style="color: #ffffff;">${customer.fullName}</strong>,</p>
                        <p style="font-size: 15px; color: #aaaaaa; line-height: 1.6;">Hemos validado tu pago por Yape/Plin (N° Operación: ${order.yapeTxId}) exitosamente. A continuación, te entregamos tus comprobantes digitales oficiales para participar en el sorteo <strong>${event.name}</strong>.</p>
                        <div style="margin: 40px 0;">
                            ${ticketsHtml}
                        </div>
                        <div style="background-color: rgba(212, 175, 55, 0.1); padding: 20px; border-left: 4px solid #d4af37; border-radius: 0 8px 8px 0; margin-top: 30px;">
                            <p style="margin: 0 0 10px 0; font-size: 14px; color: #ffffff;"><strong>📺 Transmisión en Vivo:</strong></p>
                            
                            <p style="margin: 0 0 15px 0; font-size: 14px; color: #aaaaaa; text-transform: capitalize;">${fechaSorteoFormateada} vía Facebook Live / TikTok.</p>
                            
                            <p style="margin: 0; font-size: 13px; color: #aaaaaa; border-top: 1px solid rgba(212,175,55,0.3); padding-top: 10px;">
                                <strong style="color: #d4af37;">⚠️ Importante:</strong> Guarda este correo. El código QR será requerido para validar tu identidad al momento de entregarte el premio si resultas ganador.
                            </p>
                        </div>
                    </div>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log(`✅ [Correo] Tickets enviados a ${customer.email}`);
    } catch (error) {
        console.error("❌ [Correo] Error al enviar los tickets:", error);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// FUNCIÓN AUXILIAR: Notificación de WhatsApp
// ─────────────────────────────────────────────────────────────────────────────
const sendAdminWhatsAppNotification = async (order, customer, event) => {
    const GREEN_API_ID    = (process.env.GREEN_API_ID_INSTANCE || '').trim();
    const GREEN_API_TOKEN = (process.env.GREEN_API_TOKEN_INSTANCE || '').trim();
    const ADMIN_PHONE     = (process.env.ADMIN_PHONE || '').trim();
    const PANEL_URL       = (process.env.PANEL_URL || 'http://premiosinnovacion.com/dashboard').trim();

    if (!GREEN_API_ID || !GREEN_API_TOKEN || !ADMIN_PHONE) return;

    const linkDirecto = `${PANEL_URL}?tab=ventas&search=${order.yapeTxId}`;
    const GREEN_API_BASE = (process.env.GREEN_API_URL || 'https://7107.api.greenapi.com').trim();
    const endpoint = `${GREEN_API_BASE}/waInstance${GREEN_API_ID}/sendMessage/${GREEN_API_TOKEN}`;
    const chatId = `${ADMIN_PHONE}@c.us`;
    
    const message =
        `🚨 *NUEVA VENTA REGISTRADA* 🚨\n\n` +
        `👤 *Cliente:* ${customer.fullName}\n` +
        `🪪 *DNI:* ${customer.dni}\n` +
        `🎯 *Sorteo:* ${event.name}\n` +
        `🎫 *Tickets:* ${order.quantity}\n` +
        `💰 *Monto:* S/ ${order.totalPrice}\n` +
        `🔑 *N° Operación Yape:* ${order.yapeTxId}\n\n` +
        `✅ Aprobar rápido aquí:\n${linkDirecto}`;

    try {
        const response = await fetch(endpoint, {
            method:  'POST',
            headers: { 'Content-Type': 'application/json' },
            body:    JSON.stringify({ chatId, message }),
        });
        if (!response.ok) console.error(`❌ [WhatsApp] Error de Green API`);
    } catch (error) {
         console.error("❌ [WhatsApp] Error de conexión:", error.message);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// FUNCIÓN AUXILIAR: Enviar PDF por WhatsApp al Cliente
// ─────────────────────────────────────────────────────────────────────────────
const sendCustomerWhatsAppPDF = async (order, customer, event, tickets) => {
    const GREEN_API_ID = (process.env.GREEN_API_ID_INSTANCE || '').trim();
    const GREEN_API_TOKEN = (process.env.GREEN_API_TOKEN_INSTANCE || '').trim();
    
    // Si no hay API o el cliente no dejó celular, no hacemos nada
    if (!GREEN_API_ID || !GREEN_API_TOKEN || !customer.phone) return;

    try {
        // 1. Generamos el PDF físicamente en el servidor
        const pdfPath = await generarPdfTickets(order, customer, event, tickets);

        // 2. Preparamos la conexión a Green-API para enviar archivos
        const GREEN_API_BASE = (process.env.GREEN_API_URL || 'https://7107.api.greenapi.com').trim();
        const endpoint = `${GREEN_API_BASE}/waInstance${GREEN_API_ID}/sendFileByUpload/${GREEN_API_TOKEN}`;
        
        // WhatsApp requiere código de país. Asumimos Perú (+51) si no lo tiene
        let phoneStr = customer.phone.replace(/\D/g, ''); // Quitamos espacios o guiones
        if (phoneStr.length === 9) phoneStr = `51${phoneStr}`; 
        const chatId = `${phoneStr}@c.us`;

        // 3. El texto amigable (Caption)
        const captionText = `¡Hola *${customer.fullName}*! 🎉\n\n` +
            `Te saluda el equipo de Innovación B&C. Hemos validado exitosamente tu pago.\n\n` +
            `Adjunto a este mensaje encontrarás un PDF con tus *${tickets.length} tickets oficiales* para el sorteo de *${event.name}*.\n\n` +
            `¡Te deseamos muchísima suerte! 🍀`;

        // 4. Armamos el formulario con el archivo
        const formData = new FormData();
        formData.append('chatId', chatId);
        formData.append('caption', captionText);
        formData.append('file', fs.createReadStream(pdfPath));

        // 5. Enviamos la petición
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: formData.getHeaders(),
            body: formData,
            // Importante: no setear el header 'Content-Type', FormData lo hace automático
        });

        if (response.ok) {
            console.log(`✅ [WhatsApp] PDF enviado al cliente ${customer.phone}`);
        } else {
            const errorDetails = await response.text(); 
            console.error(`❌ [WhatsApp] Green API rechazó el PDF. Motivo exacto:`, errorDetails);
        }

        // 6. Limpieza: Borramos el archivo temporal del servidor para no llenar el disco duro
        fs.unlinkSync(pdfPath);

    } catch (error) {
        console.error("❌ [WhatsApp] Error generando/enviando PDF al cliente:", error);
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// PROCESAR COMPRA (CORREGIDO PARA TU BASE DE DATOS ACTUAL)
// ─────────────────────────────────────────────────────────────────────────────
const processPurchase = async (req, res) => {
    try {
        const { eventId, quantity, yapeTxId, customerData } = req.body;
        
        if (!eventId || !quantity || !yapeTxId || !customerData || !customerData.dni) {
            return res.status(400).json({ error: "Faltan datos obligatorios para procesar la compra." });
        }

        const qty = parseInt(quantity);
        if (isNaN(qty) || qty <= 0 || qty > 100) {
            return res.status(400).json({ error: "Cantidad de tickets inválida." });
        }

        const { dni, fullName, phone, email } = customerData;

        // AQUÍ EMPIEZA LA TRANSACCIÓN (Esta fue la línea que se borró por accidente)
        const result = await prisma.$transaction(async (tx) => {
            
            // FOR UPDATE bloquea la fila del evento transitoriamente para evitar tickets duplicados
            const eventos = await tx.$queryRaw`SELECT * FROM "Event" WHERE id = ${parseInt(eventId)} FOR UPDATE`;
            const event = eventos[0];

            if (!event) throw new Error("El evento seleccionado no existe.");

            if (new Date() > new Date(event.salesEndDate)) {
                throw new Error("Por seguridad: El tiempo de ventas para este sorteo ha finalizado.");
            }

            let clientePorDni = await tx.customer.findUnique({ where: { dni } });
            let clientePorCorreo = email ? await tx.customer.findUnique({ where: { email } }) : null;
            let customer;

            if (clientePorDni && clientePorCorreo && clientePorDni.id !== clientePorCorreo.id) {
                customer = clientePorDni;
            } else if (clientePorDni) {
                customer = await tx.customer.update({
                    where: { id: clientePorDni.id },
                    data: { fullName, phone: phone || null, email: email || null }
                });
            } else if (clientePorCorreo) {
                customer = await tx.customer.update({
                    where: { id: clientePorCorreo.id },
                    data: { fullName, phone: phone || null, dni }
                });
            } else {
                customer = await tx.customer.create({
                    data: { 
                        dni, 
                        fullName, 
                        phone: phone || null, 
                        email: email || null, 
                        password: dni 
                    }
                });
            }

            const totalPrice = qty * event.ticketPrice;

            const order = await tx.order.create({
                data: {
                    customerId: customer.id,
                    eventId:    event.id,
                    quantity:   qty,
                    totalPrice,
                    yapeTxId,
                    status:     "PENDIENTE"
                }
            });

            const ultimoTicket = await tx.ticket.findFirst({
                where: { order: { eventId: event.id } },
                orderBy: { id: 'desc' } 
            });

            let ultimoNumero = 0;
            if (ultimoTicket && ultimoTicket.ticketCode) {
                const match = ultimoTicket.ticketCode.match(/\d{3,}/);
                if (match) {
                    ultimoNumero = parseInt(match[0], 10);
                    if (isNaN(ultimoNumero)) ultimoNumero = 0;
                }
            }

            const ticketsData = [];
            for (let i = 0; i < qty; i++) {
                const numeroCorrelativo = ultimoNumero + i + 1;
                const numeroFormateado = numeroCorrelativo.toString().padStart(3, '0');
                
                const rawString    = `EVT${event.id}-ORD${order.id}-TKT${i}-${Date.now()}`;
                const securityHash = crypto.createHash('sha256').update(rawString).digest('hex').substring(0, 10).toUpperCase();

                ticketsData.push({
                    orderId:      order.id,
                    ticketCode:   `#E${event.id}-${numeroFormateado}-${securityHash.substring(0, 3)}`,
                    securityHash,
                });
            }
            
            await tx.ticket.createMany({ data: ticketsData });
            const createdTickets = await tx.ticket.findMany({ where: { orderId: order.id } });
            
            return { order, customer, event, createdTickets };
        }); 
        // AQUÍ TERMINA LA TRANSACCIÓN

        // Notificación en background sin await (No traba la página web)
        sendAdminWhatsAppNotification(result.order, result.customer, result.event)
            .catch(waError => console.error("❌ [WhatsApp] Error en background:", waError.message));

        res.status(201).json({ mensaje: "Compra registrada exitosamente.", datos: result });

    } catch (error) {
        console.error("❌ Error en la compra:", error.message);
        const isClientError = error.message.includes("no existe") || error.message.includes("Por seguridad") || error.message.includes("inválid");
        res.status(isClientError ? 400 : 500).json({ error: isClientError ? error.message : "Error interno del servidor. Inténtalo más tarde." });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// OBTENER ÓRDENES (LA FUNCIÓN QUE FALTABA)
// ─────────────────────────────────────────────────────────────────────────────
const getOrders = async (req, res) => {
    try {
        const orders = await prisma.order.findMany({
            include: { customer: true, event: true, tickets: true },
            orderBy: { createdAt: 'desc' }
        });
        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ error: "Error al cargar las ventas" });
    }
};

// ─────────────────────────────────────────────────────────────────────────────
// APROBAR O RECHAZAR PAGO
// ─────────────────────────────────────────────────────────────────────────────
const updateOrderStatus = async (req, res) => {
    try {
        const { id }     = req.params;
        const { status } = req.body;

        const estadosValidos = ['APROBADO', 'RECHAZADO', 'PENDIENTE'];
        if (!estadosValidos.includes(status)) {
            return res.status(400).json({ error: "Intento de modificación con estado no permitido." });
        }

        const updatedOrder = await prisma.$transaction(async (tx) => {
            const currentOrder = await tx.order.findUnique({ where: { id: parseInt(id) } });
            if (!currentOrder) throw new Error("La orden no existe.");

            if (currentOrder.status !== 'PENDIENTE') {
                throw new Error(`Esta orden ya fue ${currentOrder.status} y no puede ser modificada.`);
            }

            if (status === 'RECHAZADO') {
                await tx.ticket.deleteMany({ where: { orderId: parseInt(id) } });
            }

            return await tx.order.update({
                where: { id: parseInt(id) },
                data:  { status },
                include: {
                    customer: true,
                    event: true,
                    tickets: true
                }
            });
        });

        if (status === 'APROBADO') {
            sendApprovalEmail(updatedOrder, updatedOrder.customer, updatedOrder.event, updatedOrder.tickets);
            sendCustomerWhatsAppPDF(updatedOrder, updatedOrder.customer, updatedOrder.event, updatedOrder.tickets)
                .catch(err => console.error("Error en background WA PDF:", err));
        }

        res.status(200).json({
            mensaje: `Orden ${status} correctamente`,
            order:   updatedOrder
        });
    } catch (error) {
        console.error("Error al actualizar orden:", error.message);
        const isClientError = error.message.includes("no puede ser modificada") || error.message.includes("no existe");
        res.status(isClientError ? 400 : 500).json({ error: isClientError ? error.message : "Error al actualizar el estado" });
    }
};

module.exports = { processPurchase, getOrders, updateOrderStatus };