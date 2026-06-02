const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
    console.log('Iniciando creación del Super Administrador...');

    // 1. Verificamos si ya existe para no duplicarlo
    const existingAdmin = await prisma.admin.findUnique({
        where: { email: 'admin@innovacionbyc.com' }
    });

    if (existingAdmin) {
        console.log('⚠️ El Super Administrador ya existe en la base de datos.');
        return;
    }

    // 2. Encriptamos la contraseña (Usaremos "1234" por ahora para que coincida con tu frontend)
    // El '10' es el nivel de "salting" (complejidad matemática de la encriptación)
    const hashedPassword = await bcrypt.hash('1234', 10);

    // 3. Lo guardamos en PostgreSQL
    await prisma.admin.create({
        data: {
            email: 'admin@innovacionbyc.com',
            password: hashedPassword
        }
    });

    console.log('✅ Super Administrador creado con éxito.');
    console.log('✉️ Correo: admin@innovacionbyc.com');
    console.log('🔑 Contraseña: 1234 (Encriptada en BD)');
}

main()
    .catch((e) => {
        console.error("❌ Error al crear el admin:", e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });