const jwt = require('jsonwebtoken');

const verifyCustomer = (req, res, next) => {
    const authHeader = req.header('Authorization');

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: "Acceso denegado. Token requerido." });
    }

    const token = authHeader.replace('Bearer ', '');

    try {
        if (!process.env.JWT_SECRET) {
            throw new Error("Configuración de servidor incompleta (JWT_SECRET no definida).");
        }

        const verified = jwt.verify(token, process.env.JWT_SECRET);
        req.customerId = verified.id;
        next();
    } catch (error) {
        // 👇 Chismoso hacia adentro
        if (error.message.includes("JWT_SECRET no definida")) {
            console.error("[CRÍTICO CustomerAuth]:", error.message);
        }
        // 👇 Mentiroso/Genérico hacia afuera
        return res.status(401).json({ error: "Token inválido o expirado." });
    }
};

module.exports = { verifyCustomer };