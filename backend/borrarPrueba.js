const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function eliminarVentaDePrueba() {
    // ⚠️ COLOCA AQUÍ EL NÚMERO DE OPERACIÓN DE TU YAPE DE PRUEBA
    const yapeTxIdPrueba = 'PRUEBA999'; 

    if (!yapeTxIdPrueba || yapeTxIdPrueba === 'AQUÍ_TU_ID') {
        console.log('❌ Por favor, define un número de operación válido para la prueba.');
        return;
    }

    try {
        console.log(`🔍 Buscando orden de prueba con Yape ID: ${yapeTxIdPrueba}...`);
        
        // 1. Encontrar la orden de prueba
        const orden = await prisma.order.findUnique({
            where: { yapeTxId: yapeTxIdPrueba },
            include: { customer: true }
        });

        if (!orden) {
            console.log('❌ No se encontró ninguna orden con ese número de operación.');
            return;
        }

        console.log(`✅ Orden encontrada. Cliente: ${orden.customer.fullName}`);

        // 2. Eliminar primero los Tickets asociados a esa orden
        const ticketsBorrados = await prisma.ticket.deleteMany({
            where: { orderId: orden.id }
        });
        console.log(`🗑️ Se eliminaron ${ticketsBorrados.count} tickets de la base de datos.`);

        // 3. Eliminar la Orden
        await prisma.order.delete({
            where: { id: orden.id }
        });
        console.log(`🗑️ Se eliminó la orden de compra ID: ${orden.id}.`);

        // 4. Validar si el cliente tiene más compras
        const clienteConOrdenes = await prisma.customer.findUnique({
            where: { id: orden.customerId },
            include: { orders: true }
        });

        // Si el cliente ya no tiene ninguna otra orden en el sistema, lo borramos para no dejar basura
        if (clienteConOrdenes && clienteConOrdenes.orders.length === 0) {
            await prisma.customer.delete({
                where: { id: orden.customerId }
            });
            console.log(`🗑️ Se eliminó el cliente de prueba (${clienteConOrdenes.fullName}) porque no tenía más compras.`);
        } else {
            console.log(`ℹ️ El cliente se mantuvo porque tiene otras órdenes reales registradas.`);
        }

        console.log('🎉 ¡Todo lo relacionado con la venta de prueba fue eliminado con éxito!');

    } catch (error) {
        console.error('❌ Error durante el proceso de borrado:', error.message);
    } finally {
        await prisma.$disconnect();
    }
}

eliminarVentaDePrueba();