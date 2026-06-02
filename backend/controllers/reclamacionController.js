const nodemailer = require('nodemailer');

// ─────────────────────────────────────────────────────────────────────────────
// CONFIGURACIÓN DE NODEMAILER (La misma que usas en ventas)
// ─────────────────────────────────────────────────────────────────────────────
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// ─────────────────────────────────────────────────────────────────────────────
// PROCESAR Y ENVIAR RECLAMO
// ─────────────────────────────────────────────────────────────────────────────
const procesarReclamo = async (req, res) => {
    try {
        const { nombres, apellidos, dni, celular, correo, direccion, tipo, detalle, pedido } = req.body;

        // 1. Validar que lleguen los datos
        if (!nombres || !dni || !correo || !detalle) {
            return res.status(400).json({ error: "Faltan datos obligatorios." });
        }

        // 2. Generar el número oficial de reclamo
        const numAleatorio = Math.floor(100000 + Math.random() * 900000);
        const numeroReclamo = `REC-${numAleatorio}`;

        // 3. Correo para el DUEÑO DE LA EMPRESA (Toda la información)
        const mailParaEmpresa = {
            from: `"Libro de Reclamaciones" <${process.env.EMAIL_USER}>`,
            to: 'bcinnovacion1@gmail.com', // 👈 Aquí le llegará al dueño
            subject: `🚨 NUEVA ${tipo.toUpperCase()} - ${numeroReclamo}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #f9f9f9; padding: 20px; border-top: 4px solid #D4AF37;">
                    <h2 style="color: #111;">Nuevo Ingreso: ${tipo}</h2>
                    <p><strong>Número de Seguimiento:</strong> <span style="color: #D4AF37; font-weight: bold; font-size: 16px;">${numeroReclamo}</span></p>
                    <hr style="border: 1px solid #ddd;" />
                    <h3 style="color: #333;">Datos del Consumidor:</h3>
                    <ul style="color: #555; line-height: 1.6;">
                        <li><strong>Nombre Completo:</strong> ${nombres} ${apellidos}</li>
                        <li><strong>DNI/CE:</strong> ${dni}</li>
                        <li><strong>Celular:</strong> ${celular}</li>
                        <li><strong>Correo:</strong> ${correo}</li>
                        <li><strong>Dirección:</strong> ${direccion || 'No especificada'}</li>
                    </ul>
                    <hr style="border: 1px solid #ddd;" />
                    <h3 style="color: #333;">Detalle del ${tipo}:</h3>
                    <p style="color: #555; background: #fff; padding: 15px; border-left: 3px solid #D4AF37;">${detalle}</p>
                    <h3 style="color: #333;">Pedido del Consumidor:</h3>
                    <p style="color: #555; background: #fff; padding: 15px; border-left: 3px solid #D4AF37;">${pedido}</p>
                </div>
            `
        };

        // 4. Correo de RESPALDO PARA EL CLIENTE (Comprobante legal)
        const mailParaCliente = {
            from: `"Innovación B&C - Legal" <${process.env.EMAIL_USER}>`,
            to: correo,
            subject: `Copia de su ${tipo} - INNOVACIÓN B&C`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #0a0a0a; color: #ffffff; padding: 30px;">
                    <div style="text-align: center; border-bottom: 1px solid #d4af37; padding-bottom: 20px; mb-20px;">
                        <h1 style="color: #d4af37; text-transform: uppercase; margin: 0;">Libro de Reclamaciones</h1>
                    </div>
                    <p>Hola <strong>${nombres}</strong>,</p>
                    <p>Hemos recibido correctamente su ${tipo.toLowerCase()} en nuestro Libro de Reclamaciones Virtual.</p>
                    <div style="background-color: #111; border: 1px solid #333; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px;">
                        <p style="margin: 0; color: #aaa; font-size: 12px; text-transform: uppercase;">Su número de seguimiento es:</p>
                        <p style="margin: 10px 0 0 0; color: #D4AF37; font-size: 24px; font-weight: bold; letter-spacing: 2px;">${numeroReclamo}</p>
                    </div>
                    <p style="color: #aaa; font-size: 14px; line-height: 1.6;">Estaremos analizando su caso detalladamente y le brindaremos una respuesta formal por este medio en un plazo máximo de quince (15) días hábiles, conforme a la normativa de INDECOPI.</p>
                    <br/>
                    <p style="color: #fff; margin-bottom: 0;">Atentamente,</p>
                    <p style="color: #D4AF37; margin-top: 5px;"><strong>Equipo de Atención al Cliente<br/>Innovación B&C E.I.R.L.</strong></p>
                </div>
            `
        };

        // 5. Enviamos los dos correos al mismo tiempo
        await Promise.all([
            transporter.sendMail(mailParaEmpresa),
            transporter.sendMail(mailParaCliente)
        ]);

        console.log(`✅ [Reclamos] ${tipo} ${numeroReclamo} procesado y correos enviados.`);
        res.status(200).json({ success: true, numeroReclamo });

    } catch (error) {
        console.error("❌ [Reclamos] Error al enviar correos:", error);
        res.status(500).json({ error: "Error interno al enviar el reclamo." });
    }
};

module.exports = { procesarReclamo };