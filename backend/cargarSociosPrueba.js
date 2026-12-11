
require('dotenv').config();

const mongoose = require('mongoose');
const Socio = require('./models/Socio');

const socios = [
    {
        dni: '99999001',
        nombres: 'Juan Carlos Quispe Huaman',
        telefono: '900000001',
        direccion: 'San Pedro de Cajas - Junin',
        fechaIncorporacion: '2026-01-15'
    },
    {
        dni: '99999002',
        nombres: 'Maria Elena Rojas Castillo',
        telefono: '900000002',
        direccion: 'San Pedro de Cajas - Junin',
        fechaIncorporacion: '2026-02-10'
    },
    {
        dni: '99999003',
        nombres: 'Pedro Antonio Yupanqui Lopez',
        telefono: '900000003',
        direccion: 'San Pedro de Cajas - Junin',
        fechaIncorporacion: '2026-03-05'
    },
    {
        dni: '99999004',
        nombres: 'Rosa Isabel Huayta Flores',
        telefono: '900000004',
        direccion: 'San Pedro de Cajas - Junin',
        fechaIncorporacion: '2026-04-20'
    },
    {
        dni: '99999005',
        nombres: 'Miguel Angel Cardenas Soto',
        telefono: '900000005',
        direccion: 'San Pedro de Cajas - Junin',
        fechaIncorporacion: '2026-05-12'
    }
];

const cargarSocios = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Conexión con MongoDB establecida.');

        const operaciones = socios.map(socio => ({
            updateOne: {
                filter: { dni: socio.dni },
                update: {
                    $setOnInsert: {
                        ...socio,
                        fechaIncorporacion: new Date(
                            `${socio.fechaIncorporacion}T12:00:00.000Z`
                        ),
                        estado: 'Activo'
                    }
                },
                upsert: true
            }
        }));

        const resultado = await Socio.bulkWrite(operaciones);

        console.log('Carga de socios finalizada correctamente.');
        console.log('Nuevos socios registrados:', resultado.upsertedCount);
        console.log('Total de socios incluidos en el archivo:', socios.length);
        console.log('Los socios existentes no fueron modificados.');

    } catch (error) {
        console.error('Error al cargar socios:', error.message);
    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    }
};

cargarSocios();
