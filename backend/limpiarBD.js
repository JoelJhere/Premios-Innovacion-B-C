const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function limpiarBaseDeDatos() {
    console.log("🧹 Iniciando limpieza de datos de prueba...");

    try {
        // 1. Borramos los tickets generados
        const tickets = await prisma.ticket.deleteMany({});
        console.log(`✅ ${tickets.count} Tickets eliminados.`);

        // 2. Borramos las órdenes/ventas
        const ordenes = await prisma.order.deleteMany({});
        console.log(`✅ ${ordenes.count} Órdenes de compra eliminadas.`);

        // 3. Borramos los clientes de prueba
        const clientes = await prisma.customer.deleteMany({});
        console.log(`✅ ${clientes.count} Clientes eliminados.`);

        console.log("🎉 ¡Base de datos limpia y lista para producción!");
    } catch (error) {
        console.error("❌ Ocurrió un error durante la limpieza:", error);
    } finally {
        await prisma.$disconnect();
    }
}

limpiarBaseDeDatos();
