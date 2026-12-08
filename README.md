# Premios Innovación B&C — Plataforma Integral de Sorteos Digitales

Aplicación web **Full-Stack** diseñada para la comercialización de tickets de sorteos digitales, conciliación de pagos mediante billeteras digitales (Yape/Plin), administración de eventos y entrega automatizada de comprobantes oficiales con código QR vía WhatsApp y correo electrónico.

---

## Características Principales

* **Catálogo Dinámico de Sorteos y Premios:** Gestión de eventos con fechas de sorteo, cierre automático de ventas, premios destacados y almacenamiento de imágenes en Cloudinary.
* **Experiencia de Compra Optimizada (Mobile-First):** Modal interactivo de 4 pasos con persistencia en `localStorage` (protección contra recargas accidentales durante el pago) y validaciones en tiempo real (DNI, celular y nombres obligatorios; correo electrónico opcional).
* **Control Estricto de Concurrencia:** Generación de boletos correlativos dentro de transacciones ACID de Prisma con bloqueo a nivel de fila (`FOR UPDATE`) en PostgreSQL para impedir códigos duplicados en compras simultáneas.
* **Seguridad Antifraude (QR + SHA-256):** Cada ticket cuenta con un código correlativo único y un `securityHash` encriptado con SHA-256 verificable mediante escáner QR.
* **Panel Administrativo Protegido:** Dashboard exclusivo para aprobar o rechazar pagos con autenticación JWT, contraseñas encriptadas (`bcryptjs`) y eliminación automática de boletos en órdenes rechazadas.
* **Automatización Omnicanal:**
  * Notificación instantánea por WhatsApp al administrador con enlace directo a la orden registrada.
  * Generación dinámica de comprobantes **PDF (A4 imprimible)** con `pdfkit` y envío automático al WhatsApp del cliente tras la aprobación del pago.
  * Envío paralelo de correos transaccionales HTML vía Brevo SMTP con copia oculta administrativa.
* **Protección de Endpoints:** Implementación de `express-rate-limit` (escudo anti-bots/spam en compras), `helmet` y políticas estrictas de `cors`.

---

## Stack Tecnológico

### Frontend (`frontend-vite/`)
* **Core:** React.js + Vite
* **Estilos y Animaciones:** Tailwind CSS, Framer Motion, Lucide React
* **Utilidades:** `html2canvas` (descarga de tickets en PNG), `html5-qrcode` (escáner de validación)
* **Despliegue:** Vercel

### Backend (`backend/`)
* **Core:** Node.js + Express 5
* **Base de Datos y ORM:** PostgreSQL + Prisma ORM
* **Seguridad:** `jsonwebtoken`, `bcryptjs`, `helmet`, `cors`, `cookie-parser`, `express-rate-limit`
* **Archivos y Mensajería:** `pdfkit`, `multer`, `cloudinary`, `nodemailer` (Brevo SMTP), API nativa `fetch`/`FormData`/`Blob` (Green API)
* **Despliegue:** VPS Linux gestionado con PM2

---

## Estructura del Proyecto

```text
Premios-Innovacion-B-C/
├── backend/
│   ├── controllers/         # Lógica de negocio (órdenes, autenticación, eventos)
│   ├── middleware/          # Protección de rutas JWT (adminAuth)
│   ├── prisma/
│   │   └── schema.prisma    # Modelos relacionales (Admin, Event, Product, Customer, Order, Ticket)
│   ├── routes/              # Definición de endpoints y rate limiters
│   ├── temp/                # Almacenamiento temporal de PDFs (autolimpiable)
│   ├── utils/
│   │   └── pdfGenerator.js  # Motor de generación de PDFs con QR
│   └── package.json
└── frontend-vite/
    ├── public/              # Recursos estáticos (QR Yape, logos, fondos)
    ├── src/
    │   ├── components/      # PaymentModal, TicketDigital, PrizeCard, etc.
    │   ├── config/          # Configuración de API_URL
    │   └── pages/           # Vistas públicas y Dashboard administrativo
    ├── vercel.json
    └── package.json
```

---

## Modelo de Datos (Prisma / PostgreSQL)

El esquema relacional se compone de 6 entidades principales:
1. **`Admin`:** Credenciales de acceso al panel de administración.
2. **`Event`:** Sorteos activos, precios de tickets y fechas de cierre/transmisión.
3. **`Product`:** Premios vinculados a cada evento (con borrado en cascada y referencia al ticket ganador).
4. **`Customer`:** Participantes identificados de forma única por `dni` (con `email` opcional).
5. **`Order`:** Órdenes de compra, código de operación Yape/Plin (`yapeTxId`) y estado (`PENDIENTE`, `APROBADO`, `RECHAZADO`).
6. **`Ticket`:** Boletos individuales con `ticketCode` y `securityHash` únicos.

---

## Variables de Entorno

### Backend (`backend/.env`)
```env
PORT=3000
DATABASE_URL="postgresql://usuario:password@localhost:5432/nombre_bd"
JWT_SECRET="tu_clave_secreta_segura"

# Correo Transaccional (Brevo SMTP)
EMAIL_USER="tu_usuario_brevo"
EMAIL_PASS="tu_clave_smtp_brevo"

# Automatización WhatsApp (Green API)
GREEN_API_URL="https://7107.api.greenapi.com"
GREEN_API_ID_INSTANCE="tu_id_instancia"
GREEN_API_TOKEN_INSTANCE="tu_token_instancia"
ADMIN_PHONE="519XXXXXXXX"
PANEL_URL="https://premiosinnovacion.com/dashboard"

# Almacenamiento de Imágenes (Cloudinary)
CLOUDINARY_CLOUD_NAME="tu_cloud_name"
CLOUDINARY_API_KEY="tu_api_key"
CLOUDINARY_API_SECRET="tu_api_secret"
```

### Frontend (`frontend-vite/.env`)
```env
VITE_API_URL="https://tu-backend-api.com/api"
```

---

## Instalación y Ejecución Local

### 1. Clonar el repositorio
```bash
git clone https://github.com/JoelJhere/Premios-Innovacion-B-C.git
cd Premios-Innovacion-B-C
```

### 2. Configurar y levantar el Backend
```bash
cd backend
npm install
npx prisma generate
npx prisma db push
node index.js
```

### 3. Configurar y levantar el Frontend
```bash
cd ../frontend-vite
npm install
npm run dev
```

---

## Despliegue en Producción

* **Backend (VPS Linux):** Se actualiza mediante `git pull` dentro de `backend/`, se sincroniza el esquema con `npx prisma db push` si hay cambios en la base de datos y se administra el proceso en segundo plano con **PM2** (`pm2 restart all`, `pm2 logs`).
* **Frontend (Vercel):** Despliegue automático conectado al repositorio principal con enrutamiento SPA configurado en `vercel.json`.

---

## Autor

**Joel Jheremy Cerquin Rodriguez**  
Desarrollador Full-Stack — [GitHub (@JoelJhere)](https://github.com/JoelJhere)
