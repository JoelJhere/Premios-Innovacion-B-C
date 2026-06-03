const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
    console.log('Iniciando creación del Super Administrador...');

    // 1. Credenciales seguras para producción
    const adminEmail = 'gerencia@innovacionbc.com'; 
    const plainPassword = 'Innova_Admin_2026#Secure!'; 

    // 2. Verificamos si ya existe para no duplicarlo
    const existingAdmin = await prisma.admin.findUnique({
        where: { email: adminEmail }
    });

    if (existingAdmin) {
        console.log(`⚠️ El Administrador (${adminEmail}) ya existe en la base de datos.`);
        return;
    }

    // 3. Encriptamos la contraseña segura
    const hashedPassword = await bcrypt.hash(plainPassword, 10);

    // 4. Lo guardamos en PostgreSQL
    await prisma.admin.create({
        data: {
            email: adminEmail,
            password: hashedPassword
        }
    });

    console.log('✅ Super Administrador creado con éxito.');
    console.log('--- GUARDA ESTOS DATOS PARA EL DUEÑO ---');
    console.log(`✉️ Correo: ${adminEmail}`);
    console.log(`🔑 Contraseña: ${plainPassword}`);
    console.log('----------------------------------------');
}

main()
    .catch((e) => {
        console.error("❌ Error al crear el admin:", e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });