
require('dotenv').config();

const mongoose = require('mongoose');
const conectarDB = require('./config/database');
const MovimientoFibra = require('./models/MovimientoFibra');

const regularizar = async () => {
    let session;

    try {
        await conectarDB();
        session = await mongoose.startSession();

        await session.withTransaction(async () => {
            const salida1 = await MovimientoFibra.findOne({
                referencia: 'VENTA-TEST-001',
                tipo: 'Salida'
            }).session(session);

            const salida2 = await MovimientoFibra.findOne({
                referencia: 'VENTA-TEST-002',
                tipo: 'Salida'
            }).session(session);

            const salidaAdicional = await MovimientoFibra.findOne({
                referencia: 'VENTA-TEST-001-ALP-SPLIT',
                tipo: 'Salida'
            }).session(session);

            if (!salida1 || !salida2) {
                throw new Error('No se encontraron las dos salidas originales.');
            }

            // Evitar duplicar la regularización si se ejecuta nuevamente.
            if (salidaAdicional) {
                const correcto =
                    salida1.cantidadKg === 4.5 &&
                    salida1.especie === 'Ovino' &&
                    salida2.cantidadKg === 7 &&
                    salida2.especie === 'Alpaca' &&
                    salidaAdicional.cantidadKg === 1 &&
                    salidaAdicional.especie === 'Alpaca';

                if (!correcto) {
                    throw new Error('La regularización existente requiere revisión.');
                }

                console.log('Las salidas ya estaban regularizadas.');
                return;
            }

            if (
                salida1.cantidadKg !== 5.5 ||
                salida2.cantidadKg !== 7 ||
                salida1.especie ||
                salida2.especie
            ) {
                throw new Error(
                    'Los movimientos originales no coinciden con los datos esperados. No se modificó nada.'
                );
            }

            // Primera venta: 4.50 kg Ovino.
            salida1.cantidadKg = 4.5;
            salida1.especie = 'Ovino';
            salida1.observaciones =
                'Regularización: salida de fibra Ovino de la venta de prueba.';
            await salida1.save({ session });

            // Segunda venta: 7.00 kg Alpaca.
            salida2.especie = 'Alpaca';
            salida2.observaciones =
                'Regularización: salida de fibra Alpaca de la venta de prueba.';
            await salida2.save({ session });

            // Un kilogramo adicional de Alpaca de la primera venta.
            const movimientoAdicional = new MovimientoFibra({
                tipo: 'Salida',
                especie: 'Alpaca',
                cantidadKg: 1,
                fecha: salida1.fecha,
                referencia: 'VENTA-TEST-001-ALP-SPLIT',
                observaciones:
                    'Distribución de la primera venta: segundo movimiento de Alpaca.'
            });

            await movimientoAdicional.save({ session });

            console.log('Salidas regularizadas correctamente.');
            console.log('Ovino: 4.50 kg');
            console.log('Alpaca: 8.00 kg');
            console.log('Total: 12.50 kg');
        });

    } catch (error) {
        console.error('Error:', error.message);
    } finally {
        if (session) await session.endSession();
        await mongoose.disconnect();
    }
};

regularizar();
