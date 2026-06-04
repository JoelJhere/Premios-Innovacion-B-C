require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const nodemailer = require('nodemailer');
const prisma = new PrismaClient();

// Toma el número de Yape que escribas en la consola
const yapeTxId = process.argv[2];

if (!yapeTxId) {
    console.log("❌ Error: Faltó el número de Yape.");
    console.log("👉 Ejemplo de uso: node reenviarTicket.js 248154046");
    process.exit(1);
}

async function reenviarTickets() {
    try {
        console.log(`🔍 Buscando orden aprobada con Yape N°: ${yapeTxId}...`);
        
        const order = await prisma.order.findFirst({
            where: { yapeTxId: yapeTxId },
            include: { customer: true, event: true, tickets: true }
        });

        if (!order) {
            console.log("❌ No se encontró ninguna orden con ese Yape en la base de datos.");
            return;
        }

        if (order.status !== 'APROBADO') {
            console.log(`⚠️ Atención: La orden está en estado '${order.status}'. Solo se pueden reenviar tickets de órdenes APROBADAS.`);
            return;
        }

        const customer = order.customer;
        const event = order.event;
        const tickets = order.tickets;

        if (!customer.email) {
            console.log("❌ El cliente no registró un correo electrónico al momento de la compra.");
            return;
        }

        console.log(`✅ Cliente: ${customer.fullName}. Preparando reenvío al correo: ${customer.email}...`);

        // Misma configuración exacta de tu index.js (IPv4 forzado)
        const transporter = nodemailer.createTransport({
            host: 'smtp.gmail.com', 
            port: 587,              
            secure: false,           
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            },
            family: 4   
        });

        // Exactamente tu mismo diseño HTML para los tickets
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
            from: `"Sorteos Innovacion B&C" <${process.env.EMAIL_USER}>`,
            to: customer.email,
            subject: `🎟️ REENVÍO: Tus tickets oficiales para: ${event.name}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #0a0a0a; color: #ffffff;">
                    <div style="background-color: #111111; padding: 30px 20px; text-align: center; border-bottom: 2px solid #d4af37;">
                        <h1 style="margin: 0; color: #d4af37; font-size: 24px; text-transform: uppercase; letter-spacing: 1px;">¡Aquí están tus tickets!</h1>
                    </div>
                    <div style="padding: 30px 20px;">
                        <p style="font-size: 16px; color: #cccccc;">Hola <strong style="color: #ffffff;">${customer.fullName}</strong>,</p>
                        <p style="font-size: 15px; color: #aaaaaa; line-height: 1.6;">Como lo solicitaste, te estamos reenviando tus comprobantes digitales oficiales correspondientes al pago con Yape (N° Operación: ${order.yapeTxId}) para el sorteo <strong>${event.name}</strong>.</p>
                        <div style="margin: 40px 0;">
                            ${ticketsHtml}
                        </div>
                        <div style="background-color: rgba(212, 175, 55, 0.1); padding: 20px; border-left: 4px solid #d4af37; border-radius: 0 8px 8px 0; margin-top: 30px;">
                            <p style="margin: 0 0 10px 0; font-size: 14px; color: #ffffff;"><strong>📺 Transmisión en Vivo:</strong></p>
                            <p style="margin: 0 0 15px 0; font-size: 14px; color: #aaaaaa;">15 de Noviembre, 8:00 PM vía Facebook Live / TikTok.</p>
                            <p style="margin: 0; font-size: 13px; color: #aaaaaa; border-top: 1px solid rgba(212,175,55,0.3); padding-top: 10px;">
                                <strong style="color: #d4af37;">⚠️ Importante:</strong> Guarda este correo. El código QR será requerido para validar tu identidad al momento de entregarte el premio si resultas ganador.
                            </p>
                        </div>
                    </div>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log("🎉 ¡Éxito! Correo reenviado correctamente.");

    } catch (error) {
        console.error("❌ Error al reenviar el correo:", error);
    } finally {
        await prisma.$disconnect();
    }
}

reenviarTickets();