// backend/utils/pdfGenerator.js
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const generarPdfTickets = async (order, customer, event, tickets) => {
    return new Promise(async (resolve, reject) => { 
        try {
            const fileName = `Tickets_${order.yapeTxId}_${Date.now()}.pdf`;
            const tempDir = path.join(__dirname, '..', 'temp');
            const filePath = path.join(tempDir, fileName);
            
            if (!fs.existsSync(tempDir)) {
                fs.mkdirSync(tempDir);
            }

            const doc = new PDFDocument({ margin: 40, size: 'A4' });
            const stream = fs.createWriteStream(filePath);
            doc.pipe(stream);

            const colorOro = '#d4af37';
            const colorGrisOscuro = '#1a1a1a';
            const colorGrisClaro = '#f9f9f9';
            const colorLinea = '#e0e0e0';

            // --- 1. ENCABEZADO DE LA HOJA ---
            doc.fillColor(colorGrisOscuro).fontSize(24).font('Helvetica-Bold')
               .text('INNOVACIÓN B&C', { align: 'center', characterSpacing: 2 });
            doc.fillColor(colorOro).fontSize(10).font('Helvetica-Bold')
               .text('TICKETS DIGITALES OFICIALES', { align: 'center', characterSpacing: 3 });
            doc.moveDown(1.5);

            doc.fillColor(colorGrisOscuro).fontSize(14).font('Helvetica-Bold')
               .text('¡Compra Verificada Exitosamente!', 40);
            doc.moveDown(0.5);
            
            doc.fontSize(11).font('Helvetica');
            doc.fillColor(colorGrisOscuro).text('Sorteo: ', { continued: true }).font('Helvetica-Bold').text(`${event.name}`);
            doc.font('Helvetica').text('N° Operación Yape: ', { continued: true }).font('Helvetica-Bold').text(`${order.yapeTxId}`);
            doc.moveDown(1.5);

            let currentY = doc.y;

            // --- 2. DIBUJO DE CADA TICKET ---
            for (let i = 0; i < tickets.length; i++) {
                const t = tickets[i];

                if (currentY + 240 > 780) {
                    doc.addPage();
                    currentY = 50; 
                }

                doc.roundedRect(40, currentY, 515, 240, 8)
                   .lineWidth(1.5)
                   .fillAndStroke(colorGrisClaro, colorOro);

                doc.fillColor(colorOro).fontSize(10).font('Helvetica-Bold')
                   .text(`TICKET OFICIAL ${i + 1} DE ${tickets.length}`, 40, currentY + 15, { align: 'center', width: 515, characterSpacing: 1 });

                doc.fillColor(colorGrisOscuro).fontSize(30).font('Helvetica-Bold')
                   .text(t.ticketCode, 40, currentY + 35, { align: 'center', width: 515 });

                // 👇 LA MAGIA SIN LIBRERÍAS 👇
                // Descargamos el QR directamente de la misma API que usas en React y Gmail
                const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${t.securityHash}&margin=1`;
                const qrResponse = await fetch(qrUrl);
                const qrArrayBuffer = await qrResponse.arrayBuffer();
                const qrBuffer = Buffer.from(qrArrayBuffer); // Lo convertimos a formato nativo de Node.js
                
                // Lo dibujamos en el PDF
                doc.image(qrBuffer, 242, currentY + 80, { width: 110 });

                doc.moveTo(60, currentY + 200).lineTo(535, currentY + 200).lineWidth(1).stroke(colorLinea);
                
                doc.fillColor('#555555').fontSize(9).font('Helvetica').text('Titular:', 60, currentY + 210);
                doc.fillColor(colorGrisOscuro).font('Helvetica-Bold').text(customer.fullName.toUpperCase(), 40, currentY + 210, { align: 'right', width: 495 });
                
                doc.fillColor('#555555').font('Helvetica').text('DNI / HASH:', 60, currentY + 223);
                doc.fillColor(colorGrisOscuro).font('Helvetica-Bold').text(`${customer.dni}  |  ${t.securityHash}`, 40, currentY + 223, { align: 'right', width: 495 });

                currentY += 265;
            }

            // --- 3. PIE DE PÁGINA ---
            if (currentY > 750) {
                doc.addPage();
                currentY = 50;
            }
            doc.fillColor('#777777').fontSize(9).font('Helvetica-Oblique')
               .text('Este documento es un comprobante oficial. Guarde este archivo digital para validar su identidad en caso de resultar ganador.', 40, currentY + 10, { align: 'center', width: 515 });

            doc.end();

            stream.on('finish', () => resolve(filePath));
            stream.on('error', reject);

        } catch (error) {
            reject(error);
        }
    });
};

module.exports = { generarPdfTickets };