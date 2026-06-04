const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function limpiarEventos() {
    console.log("🧹 Iniciando limpieza de Eventos y Premios...");

    try {
        // 1. Borramos los premios/productos asociados al evento
        if (prisma.prize) {
            const premios = await prisma.prize.deleteMany({});
            console.log(`✅ ${premios.count} Premios eliminados (Tabla Prize).`);
        }
        if (prisma.product) {
            const productos = await prisma.product.deleteMany({});
            console.log(`✅ ${productos.count} Premios eliminados (Tabla Product).`);
        }

        // 2. Borramos los eventos (Sorteos)
        const eventos = await prisma.event.deleteMany({});
        console.log(`✅ ${eventos.count} Eventos (Sorteos) eliminados.`);

        console.log("🎉 ¡Eventos limpios! El panel ya está en blanco.");
    } catch (error) {
        console.error("❌ Ocurrió un error durante la limpieza:", error);
    } finally {
        await prisma.$disconnect();
    }
}

limpiarEventos();
