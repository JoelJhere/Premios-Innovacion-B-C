const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const prisma = new PrismaClient();

// CONFIGURACIÓN DE NODEMAILER PARA LOS CLIENTES
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// 1. REGISTRO DE CLIENTE
const register = async (req, res) => {
    try {
        const { nombres, dni, celular, correo, password } = req.body;

        if (!nombres || !dni || !celular || !correo || !password) {
            return res.status(400).json({ error: "Todos los campos son obligatorios" });
        }

        const emailEstandarizado = correo.toLowerCase();

        // Buscamos si ya existe el DNI o Correo
        let customer = await prisma.customer.findFirst({
            where: { OR: [{ email: correo }, { dni }] }
        });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        if (customer) {
            // MAGIA: Si el usuario existe pero su contraseña es su DNI (es decir, compró como invitado)
            if (customer.password === customer.dni) {
                customer = await prisma.customer.update({
                    where: { id: customer.id },
                    data: { fullName: nombres, phone: celular, email: correo, password: hashedPassword }
                });
            } else {
                return res.status(400).json({ error: "El DNI o Correo ya están registrados. Por favor, inicia sesión." });
            }
        } else {
            // Usuario 100% nuevo
            customer = await prisma.customer.create({
                data: { dni, fullName: nombres, phone: celular, email: correo, password: hashedPassword }
            });
        }

        // Generamos el Token de sesión
        const token = jwt.sign({ id: customer.id, email: customer.email }, process.env.JWT_SECRET || 'secreto_super_seguro', { expiresIn: '7d' });
        
        res.status(201).json({ token, customer: { id: customer.id, fullName: customer.fullName, email: customer.email } });
    } catch (error) {
        console.error("Error en registro:", error);
        res.status(500).json({ error: "Error interno del servidor" });
    }
};

// 2. INICIO DE SESIÓN
const login = async (req, res) => {
    try {
        const { correo, password } = req.body;

        const customer = await prisma.customer.findUnique({ 
            where: { email: correo.toLowerCase() } 
        });

        if (!customer) return res.status(400).json({ error: "Correo o contraseña incorrectos" });

        let isMatch = false;

        // Comprobamos si es un "Invitado" que nunca se registró formalmente
        if (customer.password === customer.dni) {
            if (password === customer.dni) {
                isMatch = true; // Entra con su DNI
            } else {
                return res.status(400).json({ error: "Tu cuenta es de invitado. Tu contraseña actual es tu DNI. Regístrate formalmente para cambiarla." });
            }
        } else {
            // Comparamos con la contraseña encriptada real
            isMatch = await bcrypt.compare(password, customer.password);
        }

        if (!isMatch) return res.status(400).json({ error: "Correo o contraseña incorrectos" });

        const token = jwt.sign({ id: customer.id, email: customer.email }, process.env.JWT_SECRET || 'secreto_super_seguro', { expiresIn: '7d' });
        
        res.status(200).json({ token, customer: { id: customer.id, fullName: customer.fullName, email: customer.email } });
    } catch (error) {
        console.error("Error en login:", error);
        res.status(500).json({ error: "Error interno del servidor" });
    }
};

// 3. OBTENER PERFIL E HISTORIAL (Ruta Protegida)
const getProfile = async (req, res) => {
    try {
        // req.customerId viene del Middleware que crearemos en el Paso 3
        const customer = await prisma.customer.findUnique({
            where: { id: req.customerId },
            select: {
                id: true,
                dni: true,
                fullName: true,
                phone: true,
                email: true,
                createdAt: true,
                orders: {
                    include: {
                        event: true,
                        tickets: true
                    },
                    orderBy: { createdAt: 'desc' }
                }
            }
        });

        if (!customer) return res.status(404).json({ error: "Usuario no encontrado" });

        res.status(200).json(customer);
    } catch (error) {
        console.error("Error al obtener perfil:", error);
        res.status(500).json({ error: "Error interno del servidor" });
    }
};

// 4. RECUPERAR CONTRASEÑA (NUEVA FUNCIÓN)
const recuperarPassword = async (req, res) => {
    try {
        const { correo, dni } = req.body;

        if (!correo || !dni) {
            return res.status(400).json({ error: "Faltan datos obligatorios." });
        }

        // 🛡️ ESCUDO ANTI-ENUMERACIÓN: Buscamos que AMBOS datos coincidan exactamente
        const customer = await prisma.customer.findFirst({
            where: { 
                email: correo.toLowerCase(), 
                dni: dni 
            }
        });

        // Respuesta genérica y fría si no coincide para no dar pistas a los hackers
        if (!customer) {
            return res.status(400).json({ error: "Los datos ingresados no coinciden con ninguna cuenta registrada." });
        }

        // Generamos una clave temporal aleatoria (ejemplo: BC-A7X9P2)
        const randomString = Math.random().toString(36).substring(2, 8).toUpperCase();
        const tempPassword = `BC-${randomString}`;

        // Encriptamos la nueva contraseña temporal
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(tempPassword, salt);

        // Actualizamos la base de datos
        await prisma.customer.update({
            where: { id: customer.id },
            data: { password: hashedPassword }
        });

        // ✉️ Enviamos el correo con diseño profesional
        const mailOptions = {
            from: `"Innovación B&C" <${process.env.EMAIL_USER}>`,
            to: customer.email,
            subject: '🔑 Recuperación de Contraseña - Innovación B&C',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #0a0a0a; color: #ffffff; border: 1px solid #333; border-radius: 10px; overflow: hidden;">
                    <div style="background-color: #111; padding: 20px; text-align: center; border-bottom: 2px solid #D4AF37;">
                        <h2 style="color: #D4AF37; margin: 0; text-transform: uppercase;">Clave Temporal</h2>
                    </div>
                    <div style="padding: 30px 20px; text-align: center;">
                        <p style="color: #ccc; font-size: 16px;">Hola <strong>${customer.fullName}</strong>,</p>
                        <p style="color: #aaa; font-size: 14px; line-height: 1.6;">Hemos validado tus datos. Tu nueva contraseña temporal de acceso es:</p>
                        
                        <div style="margin: 30px auto; background-color: rgba(212, 175, 55, 0.1); border: 1px dashed #D4AF37; padding: 20px; border-radius: 8px; max-width: 300px;">
                            <span style="font-size: 28px; font-weight: bold; color: #D4AF37; letter-spacing: 2px;">${tempPassword}</span>
                        </div>
                        
                        <p style="color: #ccc; font-size: 14px;">Utiliza esta clave para iniciar sesión en tu cuenta.</p>
                        
                        <div style="margin-top: 30px; border-top: 1px solid #333; padding-top: 20px; text-align: left;">
                            <p style="color: #D4AF37; font-size: 13px; font-weight: bold; margin: 0 0 10px 0;">
                                💡 IMPORTANTE:
                            </p>
                            <p style="color: #aaa; font-size: 12px; margin: 0; line-height: 1.5;">
                                Una vez que inicies sesión, podrás cambiar esta contraseña temporal por una que recuerdes fácilmente desde la sección <strong>"Mi Perfil / Seguridad"</strong> en tu cuenta.
                            </p>
                        </div>
                    </div>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log(`✅ [Seguridad] Clave temporal enviada al cliente: ${customer.email}`);

        res.status(200).json({ success: true, message: "Contraseña temporal enviada al correo." });

    } catch (error) {
        console.error("Error en recuperación de contraseña:", error);
        res.status(500).json({ error: "Error interno del servidor al procesar la solicitud." });
    }
};

// 5. CAMBIAR CONTRASEÑA DESDE EL PERFIL (NUEVA FUNCIÓN)
const cambiarPassword = async (req, res) => {
    try {
        // req.customerId viene de nuestro middleware verifyCustomer, garantizando que el usuario está logueado
        const customerId = req.customerId; 
        const { passwordActual, passwordNueva } = req.body;

        if (!passwordActual || !passwordNueva) {
            return res.status(400).json({ error: "Faltan datos obligatorios." });
        }

        if (passwordNueva.length < 6) {
            return res.status(400).json({ error: "La nueva contraseña debe tener al menos 6 caracteres." });
        }

        const customer = await prisma.customer.findUnique({ where: { id: customerId } });
        if (!customer) return res.status(404).json({ error: "Usuario no encontrado." });

        let isMatch = false;

        // Comprobamos si la clave actual coincide (Manejando el caso de usuarios invitados con DNI o claves encriptadas temporales/normales)
        if (customer.password === customer.dni) {
            isMatch = (passwordActual === customer.dni);
        } else {
            isMatch = await bcrypt.compare(passwordActual, customer.password);
        }

        if (!isMatch) {
            return res.status(400).json({ error: "La contraseña actual (o temporal) es incorrecta." });
        }

        // Si la validación es correcta, encriptamos la nueva contraseña
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(passwordNueva, salt);

        // Guardamos la nueva contraseña en la base de datos
        await prisma.customer.update({
            where: { id: customerId },
            data: { password: hashedPassword }
        });

        console.log(`✅ [Seguridad] Contraseña actualizada para el cliente ID: ${customerId}`);
        res.status(200).json({ success: true, message: "Contraseña actualizada correctamente." });

    } catch (error) {
        console.error("Error al cambiar contraseña:", error);
        res.status(500).json({ error: "Error interno del servidor." });
    }
};

module.exports = { register, login, getProfile, recuperarPassword, cambiarPassword };