
require('dotenv').config();

const mongoose = require('mongoose');
const conectarDB = require('./config/database');

require('./models/Animal');

const MovimientoFibra = require('./models/MovimientoFibra');
const Esquila = require('./models/Esquila');
const Venta = require('./models/Venta');

const diagnosticar = async () => {
    try {
        await conectarDB();

        const movimientos = await MovimientoFibra.find().lean();

        const esquilas = await Esquila.find()
            .populate('animal', 'codigo especie')
            .lean();

        const ventas = await Venta.find().lean();

        // 1. Mostrar registros originales de esquila
        console.log('\n===== ESQUILAS REGISTRADAS =====');

        console.log(JSON.stringify(esquilas.map(e => ({
            id: e._id,
            codigoAnimal: e.animal?.codigo,
            especie: e.animal?.especie,
            fecha: e.fecha,
            pesoFibra: e.pesoFibra
        })), null, 2));

        // 2. Mostrar ventas originales
        console.log('\n===== VENTAS REGISTRADAS =====');

        console.log(JSON.stringify(ventas.map(v => ({
            numeroVenta: v.numeroVenta,
            tipoVenta: v.tipoVenta,
            especie: v.especie,
            fecha: v.fecha,
            cantidadKg: v.cantidadKg,
            cliente: v.cliente
        })), null, 2));

        // 3. Diagnosticar movimientos sin especie
        const resultado = [];

        for (const movimiento of movimientos) {
            if (['Ovino', 'Alpaca'].includes(movimiento.especie)) {
                continue;
            }

            let especieEncontrada = null;
            let origen = 'Sin coincidencia';

            if (movimiento.tipo === 'Entrada') {
                const esquila = esquilas.find(e =>
                    movimiento.referencia === `Esquila ${e.animal?.codigo}`
                );

                if (esquila?.animal?.especie) {
                    especieEncontrada = esquila.animal.especie;
                    origen = 'Esquila y animal';
                }
            }

            if (movimiento.tipo === 'Salida') {
                const venta = ventas.find(v =>
                    v.numeroVenta === movimiento.referencia &&
                    (v.tipoVenta || 'Fibra') === 'Fibra'
                );

                if (venta?.especie) {
                    especieEncontrada = venta.especie;
                    origen = 'Venta';
                }
            }

            resultado.push({
                id: movimiento._id,
                tipo: movimiento.tipo,
                fecha: movimiento.fecha,
                cantidadKg: movimiento.cantidadKg,
                referencia: movimiento.referencia,
                especiePropuesta: especieEncontrada || 'REVISAR',
                origen
            });
        }

        console.log('\n===== DIAGNÓSTICO DE MOVIMIENTOS =====');
        console.log(JSON.stringify(resultado, null, 2));

        console.log('\n===== RESUMEN =====');
        console.log('Total de movimientos:', movimientos.length);
        console.log('Sin especie:', resultado.length);

        console.log(
            'Clasificables:',
            resultado.filter(m =>
                m.especiePropuesta !== 'REVISAR'
            ).length
        );

        console.log(
            'Pendientes de revisión:',
            resultado.filter(m =>
                m.especiePropuesta === 'REVISAR'
            ).length
        );

    } catch (error) {
        console.error('Error en diagnóstico:', error.message);
    } finally {
        await mongoose.disconnect();
    }
};

diagnosticar();
