
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');

require('dotenv').config();

const conectarDB = require('./config/database');
const { verificarToken } = require('./middleware/authMiddleware');

const authRoutes = require('./routes/authRoutes');
const animalRoutes = require('./routes/animalRoutes');
const esquilaRoutes = require('./routes/esquilaRoutes');
const fibraRoutes = require('./routes/fibraRoutes');
const ventaRoutes = require('./routes/ventaRoutes');
const socioRoutes = require('./routes/socioRoutes');

const app = express();

// Protección de cabeceras HTTP
app.use(helmet());

// Configuración de acceso desde el frontend
app.use(cors({
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Limitar el tamaño de los datos recibidos
app.use(express.json({ limit: '10kb' }));

// Limitar intentos de autenticación
const limiteAutenticacion = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        mensaje: 'Demasiados intentos. Intente nuevamente después de 15 minutos.'
    }
});

// Ruta principal
app.get('/', (req, res) => {
    res.json({
        mensaje: 'Bienvenido a SISTAG - Sistema de Administración Ganadera',
        estado: 'Servidor funcionando correctamente'
    });
});

// Rutas públicas de autenticación con límite de intentos
app.use('/api/auth', limiteAutenticacion, authRoutes);

// Protección de los demás módulos mediante token
app.use('/api', verificarToken);

app.use('/api/animales', animalRoutes);
app.use('/api/esquilas', esquilaRoutes);
app.use('/api/fibra', fibraRoutes);
app.use('/api/ventas', ventaRoutes);
app.use('/api/socios', socioRoutes);

// Inicio del servidor
const PORT = process.env.PORT || 3000;

const iniciarServidor = async () => {
    await conectarDB();

    app.listen(PORT, () => {
        console.log(`Servidor SISTAG ejecutándose en http://localhost:${PORT}`);
    });
};

iniciarServidor();
