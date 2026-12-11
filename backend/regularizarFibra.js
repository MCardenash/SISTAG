
require('dotenv').config();

const mongoose = require('mongoose');
const conectarDB = require('./config/database');

require('./models/Animal');

const MovimientoFibra = require('./models/MovimientoFibra');
const Esquila = require('./models/Esquila');

const regularizar = async () => {
    let session;

    try {
        await conectarDB();
        session = await mongoose.startSession();

        await session.withTransaction(async () => {
            const movimientos = await MovimientoFibra.find({
                tipo: 'Entrada',
                $or: [
                    { especie: { $exists: false } },
                    { especie: null }
                ]
            }).session(session);

            const esquilas = await Esquila.find()
                .populate('animal', 'codigo especie')
                .session(session);

            const actualizaciones = [];

            for (const movimiento of movimientos) {
                const coincidencias = esquilas.filter(esquila =>
                    esquila.fecha.getTime() === movimiento.fecha.getTime() &&
                    esquila.pesoFibra === movimiento.cantidadKg &&
                    esquila.animal &&
                    ['Ovino', 'Alpaca'].includes(esquila.animal.especie)
                );

                if (coincidencias.length !== 1) {
                    throw new Error(
                        `No hay coincidencia única para el movimiento ${movimiento._id}`
                    );
                }

                const esquila = coincidencias[0];

                actualizaciones.push({
                    movimiento,
                    especie: esquila.animal.especie,
                    codigo: esquila.animal.codigo
                });
            }

            console.log('\n===== REGISTROS A CLASIFICAR =====');

            actualizaciones.forEach(item => {
                console.log({
                    referencia: item.movimiento.referencia,
                    animal: item.codigo,
                    especie: item.especie,
                    cantidadKg: item.movimiento.cantidadKg
                });
            });

            for (const item of actualizaciones) {
                await MovimientoFibra.updateOne(
                    { _id: item.movimiento._id },
                    { $set: { especie: item.especie } },
                    { session }
                );
            }

            console.log('\nEntradas clasificadas:', actualizaciones.length);
        });

        console.log('\nRegularización finalizada correctamente.');

    } catch (error) {
        console.error('\nNo se completó la regularización:', error.message);
    } finally {
        if (session) await session.endSession();
        await mongoose.disconnect();
    }
};

regularizar();
