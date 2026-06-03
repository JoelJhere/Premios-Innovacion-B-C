const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = new PrismaClient();

const adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: "El correo y la contraseña son obligatorios." });
        }

        const admin = await prisma.admin.findUnique({
            where: { email: email.toLowerCase() }
        });

        if (!admin || !(await bcrypt.compare(password, admin.password))) {
            return res.status(401).json({ error: "Credenciales incorrectas o acceso denegado." });
        }

        const token = jwt.sign(
            { id: admin.id, email: admin.email, role: "SUPER_ADMIN" },
            process.env.JWT_SECRET || "FirmaSecretaInnovacion2026", 
            { expiresIn: '8h' }
        );

        // 🛡️ CONFIGURACIÓN BLINDADA PARA PRODUCCIÓN (VERCEL <-> VPS)
        res.cookie('adminToken', token, {
            httpOnly: true, 
            secure: true,      // ⚠️ OBLIGATORIO: Solo funciona con HTTPS (Lo que configuraremos con Nginx)
            sameSite: 'none', 
            domain: 'premiosinnovacion.com', // ⚠️ OBLIGATORIO: Permite que Vercel guarde la cookie enviada por tu VPS
            maxAge: 8 * 60 * 60 * 1000 
        });

        res.status(200).json({ mensaje: "Autenticación exitosa. Bienvenido al Panel." });

    } catch (error) {
        console.error("Error en el login:", error.message);
        res.status(500).json({ error: "Error interno del servidor." });
    }
};

const adminLogout = (req, res) => {
    // Para borrar la cookie, debemos usar los mismos atributos exactos con los que se creó
    res.clearCookie('adminToken', {
        httpOnly: true,
        secure: true,
        sameSite: 'none'
    });
    res.status(200).json({ mensaje: "Sesión cerrada correctamente." });
};

module.exports = { adminLogin, adminLogout };