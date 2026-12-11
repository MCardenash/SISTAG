
require('dotenv').config();

const mongoose = require('mongoose');
const Animal = require('./models/Animal');
const Esquila = require('./models/Esquila');
const MovimientoFibra = require('./models/MovimientoFibra');

const esquilas = [
    { animal: 'TEST-OVI-001', fecha: '2026-11-05', pesoFibra: 2.5, referencia: 'ESQ-TEST-001' },
    { animal: 'TEST-OVI-002', fecha: '2026-11-06', pesoFibra: 2.8, referencia: 'ESQ-TEST-002' },
    { animal: 'TEST-OVI-003', fecha: '2026-11-07', pesoFibra: 2.2, referencia: 'ESQ-TEST-003' },
    { animal: 'TEST-OVI-004', fecha: '2026-11-08', pesoFibra: 2.6, referencia: 'ESQ-TEST-004' },
    { animal: 'TEST-ALP-001', fecha: '2026-11-09', pesoFibra: 3.5, referencia: 'ESQ-TEST-005' },
    { animal: 'TEST-ALP-002', fecha: '2026-11-10', pesoFibra: 3.8, referencia: 'ESQ-TEST-006' },
    { animal: 'TEST-ALP-003', fecha: '2026-11-11', pesoFibra: 3.2, referencia: 'ESQ-TEST-007' },
    { animal: 'TEST-ALP-004', fecha: '2026-11-12', pesoFibra: 3.6, referencia: 'ESQ-TEST-008' }
];

const cargarEsquilas = async () => {
    let session;

    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Conexión con MongoDB establecida.');

        session = await mongoose.startSession();

        let nuevasEsquilas = 0;
        let nuevasEntradas = 0;

        await session.withTransaction(async () => {
            nuevasEsquilas = 0;
            nuevasEntradas = 0;

            for (const dato of esquilas) {
                const animal = await Animal.findOne({
                    codigo: dato.animal
                }).session(session);

                if (!animal) {
                    throw new Error(`No existe el animal ${dato.animal}`);
                }

                if (animal.estado !== 'Activo') {
                    throw new Error(`El animal ${dato.animal} no está activo.`);
                }

                const fecha = new Date(`${dato.fecha}T12:00:00.000Z`);

                const esquilaExistente = await Esquila.findOne({
                    animal: animal._id,
                    fecha,
                    pesoFibra: dato.pesoFibra
                }).session(session);

                if (!esquilaExistente) {
                    const nuevaEsquila = new Esquila({
                        animal: animal._id,
                        fecha,
                        pesoFibra: dato.pesoFibra,
                        observaciones: `REGISTRO DEMOSTRATIVO ${dato.referencia}`
                    });

                    await nuevaEsquila.save({ session });
                    nuevasEsquilas++;
                }

                const movimientoExistente = await MovimientoFibra.findOne({
                    referencia: dato.referencia
                }).session(session);

                if (!movimientoExistente) {
                    const entrada = new MovimientoFibra({
                        tipo: 'Entrada',
                        cantidadKg: dato.pesoFibra,
                        fecha,
                        referencia: dato.referencia,
                        observaciones: 'Entrada generada por esquila de prueba'
                    });

                    await entrada.save({ session });
                    nuevasEntradas++;
                } else if (
                    movimientoExistente.tipo !== 'Entrada' ||
                    movimientoExistente.cantidadKg !== dato.pesoFibra
                ) {
                    throw new Error(`El movimiento ${dato.referencia} ya existe con datos diferentes.`);
                }
            }
        });

        console.log('Carga de esquilas finalizada correctamente.');
        console.log('Nuevas esquilas:', nuevasEsquilas);
        console.log('Nuevas entradas de fibra:', nuevasEntradas);
        console.log('Producción prevista del archivo: 24.2 kg');

    } catch (error) {
        console.error('Error al cargar esquilas:', error.message);
    } finally {
        if (session) await session.endSession();
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    }
};

cargarEsquilas();
