const jwt = require('jsonwebtoken');

const verifyAdmin = (req, res, next) => {
    try {
        // Volvemos a buscar el token directo de tu cookie
        const token = req.cookies.adminToken;

        if (!token) {
            return res.status(401).json({ error: "Acceso denegado. No tienes autorización." });
        }

        // Usamos la misma firma del login
        const verified = jwt.verify(token, process.env.JWT_SECRET || "FirmaSecretaInnovacion2026");
        
        if (verified.role !== "SUPER_ADMIN") {
            return res.status(403).json({ error: "Acceso prohibido." });
        }

        req.admin = verified;
        next();
    } catch (error) {
        return res.status(401).json({ error: "Tu sesión ha expirado o es inválida." });
    }
};

module.exports = { verifyAdmin };