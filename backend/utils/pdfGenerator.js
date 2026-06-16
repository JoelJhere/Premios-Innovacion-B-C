// backend/utils/pdfGenerator.js
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const generarPdfTickets = async (order, customer, event, tickets) => {
    return new Promise((resolve, reject) => {
        try {
            // Creamos un nombre de archivo único temporal
            const fileName = `Tickets_${order.yapeTxId}_${Date.now()}.pdf`;
            const tempDir = path.join(__dirname, '..', 'temp');
            const filePath = path.join(tempDir, fileName);
            
            // Nos aseguramos de que exista la carpeta temporal
            if (!fs.existsSync(tempDir)) {
                fs.mkdirSync(tempDir);
            }

            // Iniciamos el documento con tamaño A4 estándar
            const doc = new PDFDocument({ margin: 50, size: 'A4' });
            const stream = fs.createWriteStream(filePath);
            doc.pipe(stream);

            // --- PALETA DE COLORES ---
            const colorOro = '#d4af37';
            const colorGrisOscuro = '#1a1a1a';
            const colorGrisClaro = '#f9f9f9';

            // --- 1. ENCABEZADO (Banner Oscuro) ---
            doc.rect(0, 0, doc.page.width, 110).fill(colorGrisOscuro);
            
            // Título principal
            doc.fillColor(colorOro).fontSize(28).font('Helvetica-Bold')
               .text('INNOVACIÓN B&C', 0, 35, { align: 'center', characterSpacing: 2 });
            
            // Subtítulo
            doc.fillColor('#ffffff').fontSize(11).font('Helvetica')
               .text('TICKETS DIGITALES OFICIALES', 0, 70, { align: 'center', characterSpacing: 3 });

            // --- 2. DATOS DE LA COMPRA ---
            doc.moveDown(4); // Bajamos el cursor después del banner
            doc.fillColor(colorGrisOscuro).fontSize(16).font('Helvetica-Bold')
               .text('¡Compra Verificada Exitosamente!');
            doc.moveDown(0.5);
            
            // Detalles estructurados
            doc.fontSize(11);
            doc.font('Helvetica-Bold').text('Titular: ', { continued: true }).font('Helvetica').text(`${customer.fullName}`);
            doc.font('Helvetica-Bold').text('DNI: ', { continued: true }).font('Helvetica').text(`${customer.dni}`);
            doc.font('Helvetica-Bold').text('Sorteo: ', { continued: true }).font('Helvetica').text(`${event.name}`);
            doc.font('Helvetica-Bold').text('N° Operación: ', { continued: true }).font('Helvetica').text(`${order.yapeTxId}`);
            doc.moveDown(2);

            // --- 3. DIBUJO DE CADA TICKET ---
            tickets.forEach((t, index) => {
                // Protección de salto de página: Si no cabe en la hoja, creamos una nueva
                if (doc.y > 680) {
                    doc.addPage();
                }

                const currentY = doc.y;

                // Dibujar el borde del ticket (Caja color oro)
                doc.roundedRect(50, currentY, doc.page.width - 100, 90, 8)
                   .lineWidth(1.5)
                   .stroke(colorOro);

                // Dibujar el fondo sutil del ticket
                doc.roundedRect(51, currentY + 1, doc.page.width - 102, 88, 7)
                   .fill(colorGrisClaro);

                // Texto superior del ticket
                doc.fillColor(colorOro).fontSize(9).font('Helvetica-Bold')
                   .text(`TICKET OFICIAL ${index + 1} DE ${tickets.length}`, 75, currentY + 15, { characterSpacing: 1 });
                
                // Código del ticket (Grande)
                doc.fillColor(colorGrisOscuro).fontSize(24).font('Helvetica-Bold')
                   .text(`${t.ticketCode}`, 75, currentY + 32);
                
                // Código Hash (Pequeño abajo)
                doc.fillColor('#888888').fontSize(9).font('Helvetica')
                   .text(`HASH: ${t.securityHash}`, 75, currentY + 65);

                doc.moveDown(5.5); // Dar espacio para dibujar el siguiente
            });

            // --- 4. PIE DE PÁGINA ---
            doc.moveDown(2);
            doc.fillColor('#666666').fontSize(10).font('Helvetica-Oblique')
               .text('Este documento es un comprobante válido. Los códigos hash garantizan la autenticidad de sus boletos.', { align: 'center' });

            doc.end();

            // Cuando termine de escribir el archivo, resolvemos la promesa
            stream.on('finish', () => {
                resolve(filePath);
            });
            stream.on('error', (err) => {
                reject(err);
            });

        } catch (error) {
            reject(error);
        }
    });
};

module.exports = { generarPdfTickets };