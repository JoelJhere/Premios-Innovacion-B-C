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

        // Usamos tu firma original por si el .env está fallando en tu PC
        const token = jwt.sign(
            { id: admin.id, email: admin.email, role: "SUPER_ADMIN" },
            process.env.JWT_SECRET || "FirmaSecretaInnovacion2026", 
            { expiresIn: '8h' }
        );

        // VOLVEMOS A TU COOKIE ORIGINAL (La que te funcionaba sin problemas)
        res.cookie('adminToken', token, {
            httpOnly: true, 
            secure: false, // Relajado para localhost
            sameSite: 'lax', // Relajado para localhost
            maxAge: 8 * 60 * 60 * 1000 
        });

        res.status(200).json({ mensaje: "Autenticación exitosa. Bienvenido al Panel." });

    } catch (error) {
        console.error("Error en el login:", error.message);
        res.status(500).json({ error: "Error interno del servidor." });
    }
};

const adminLogout = (req, res) => {
    res.clearCookie('adminToken');
    res.status(200).json({ mensaje: "Sesión cerrada correctamente." });
};

module.exports = { adminLogin, adminLogout };