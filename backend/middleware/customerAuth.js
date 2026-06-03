// En tu middleware customerAuth.js
const jwt = require('jsonwebtoken')

const verifyCustomer = (req, res, next) => {
    const authHeader = req.headers['authorization']; // Se recomienda usar minúsculas en los nombres de headers

    if (!authHeader) {
        return res.status(401).json({ error: "Acceso denegado. No se proporcionó token." });
    }

    const token = authHeader.split(' ')[1]; // Split es a veces más limpio que replace

    if (!token) {
        return res.status(401).json({ error: "Formato de token inválido." });
    }

    try {
        const verified = jwt.verify(token, process.env.JWT_SECRET || 'secreto_super_seguro');
        req.customerId = verified.id;
        next();
    } catch (error) {
        return res.status(401).json({ error: "Token inválido o expirado." });
    }
};

module.exports = { verifyCustomer };