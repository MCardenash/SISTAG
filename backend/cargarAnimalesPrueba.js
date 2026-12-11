
require('dotenv').config();

const mongoose = require('mongoose');
const Animal = require('./models/Animal');

const animales = [
    // 10 OVINOS
    { codigo: 'TEST-OVI-001', especie: 'Ovino', raza: 'Corriedale', sexo: 'Hembra', nacimiento: '2022-03-15' },
    { codigo: 'TEST-OVI-002', especie: 'Ovino', raza: 'Junin', sexo: 'Macho', nacimiento: '2021-05-20' },
    { codigo: 'TEST-OVI-003', especie: 'Ovino', raza: 'Criollo', sexo: 'Hembra', nacimiento: '2023-01-10' },
    { codigo: 'TEST-OVI-004', especie: 'Ovino', raza: 'Corriedale', sexo: 'Macho', nacimiento: '2022-08-12' },
    { codigo: 'TEST-OVI-005', especie: 'Ovino', raza: 'Junin', sexo: 'Hembra', nacimiento: '2020-06-18' },
    { codigo: 'TEST-OVI-006', especie: 'Ovino', raza: 'Criollo', sexo: 'Hembra', nacimiento: '2024-02-05' },
    { codigo: 'TEST-OVI-007', especie: 'Ovino', raza: 'Corriedale', sexo: 'Macho', nacimiento: '2023-07-22' },
    { codigo: 'TEST-OVI-008', especie: 'Ovino', raza: 'Junin', sexo: 'Hembra', nacimiento: '2021-11-30' },
    { codigo: 'TEST-OVI-009', especie: 'Ovino', raza: 'Criollo', sexo: 'Macho', nacimiento: '2024-04-14' },
    { codigo: 'TEST-OVI-010', especie: 'Ovino', raza: 'Corriedale', sexo: 'Hembra', nacimiento: '2022-09-08' },

    // 10 ALPACAS
    { codigo: 'TEST-ALP-001', especie: 'Alpaca', raza: 'Huacaya', sexo: 'Hembra', nacimiento: '2021-04-12' },
    { codigo: 'TEST-ALP-002', especie: 'Alpaca', raza: 'Suri', sexo: 'Macho', nacimiento: '2020-07-19' },
    { codigo: 'TEST-ALP-003', especie: 'Alpaca', raza: 'Huacaya', sexo: 'Hembra', nacimiento: '2023-02-25' },
    { codigo: 'TEST-ALP-004', especie: 'Alpaca', raza: 'Huacaya', sexo: 'Macho', nacimiento: '2022-06-10' },
    { codigo: 'TEST-ALP-005', especie: 'Alpaca', raza: 'Suri', sexo: 'Hembra', nacimiento: '2021-09-16' },
    { codigo: 'TEST-ALP-006', especie: 'Alpaca', raza: 'Huacaya', sexo: 'Hembra', nacimiento: '2024-01-20' },
    { codigo: 'TEST-ALP-007', especie: 'Alpaca', raza: 'Suri', sexo: 'Macho', nacimiento: '2022-12-05' },
    { codigo: 'TEST-ALP-008', especie: 'Alpaca', raza: 'Huacaya', sexo: 'Hembra', nacimiento: '2020-03-28' },
    { codigo: 'TEST-ALP-009', especie: 'Alpaca', raza: 'Huacaya', sexo: 'Macho', nacimiento: '2023-08-14' },
    { codigo: 'TEST-ALP-010', especie: 'Alpaca', raza: 'Suri', sexo: 'Hembra', nacimiento: '2022-10-02' }
];

const cargarAnimales = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        const operaciones = animales.map(animal => ({
            updateOne: {
                filter: { codigo: animal.codigo },
                update: {
                    $setOnInsert: {
                        ...animal,
                        estado: 'Activo'
                    }
                },
                upsert: true
            }
        }));

        const resultado = await Animal.bulkWrite(operaciones);

        console.log('Carga de animales de prueba finalizada.');
        console.log('Nuevos animales registrados:', resultado.upsertedCount);
        console.log('Total de animales incluidos en el archivo:', animales.length);
        console.log('Los registros existentes no fueron modificados.');

    } catch (error) {
        console.error('Error al cargar animales:', error.message);
    } finally {
        await mongoose.disconnect();
    }
};

cargarAnimales();
