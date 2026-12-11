
require('dotenv').config();

const mongoose = require('mongoose');
const Venta = require('./models/Venta');
const MovimientoFibra = require('./models/MovimientoFibra');

const ventas = [
    {
        numeroVenta: 'VENTA-TEST-001',
        cliente: 'Artesanias Los Andes - PRUEBA',
        fecha: '2026-11-20',
        cantidadKg: 5.5,
        precioPorKg: 45,
        observaciones: 'Venta demostrativa de fibra'
    },
    {
        numeroVenta: 'VENTA-TEST-002',
        cliente: 'Textiles de la Sierra - PRUEBA',
        fecha: '2026-11-25',
        cantidadKg: 7,
        precioPorKg: 48,
        observaciones: 'Venta demostrativa de fibra'
    }
];

const cargarVentas = async () => {
    let session;

    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Conexión con MongoDB establecida.');

        session = await mongoose.startSession();

        let nuevasVentas = 0;
        let nuevasSalidas = 0;

        await session.withTransaction(async () => {
            nuevasVentas = 0;
            nuevasSalidas = 0;

            const entradas = await MovimientoFibra.find({
                tipo: 'Entrada'
            }).session(session);

            const salidas = await MovimientoFibra.find({
                tipo: 'Salida'
            }).session(session);

            const totalEntradas = entradas.reduce(
                (total, movimiento) => total + movimiento.cantidadKg, 0
            );

            const totalSalidas = salidas.reduce(
                (total, movimiento) => total + movimiento.cantidadKg, 0
            );

            let stockDisponible = totalEntradas - totalSalidas;

            for (const dato of ventas) {
                const ventaExistente = await Venta.findOne({
                    numeroVenta: dato.numeroVenta
                }).session(session);

                const movimientoExistente = await MovimientoFibra.findOne({
                    referencia: dato.numeroVenta
                }).session(session);

                if (ventaExistente) {
                    if (
                        !movimientoExistente ||
                        movimientoExistente.tipo !== 'Salida' ||
                        movimientoExistente.cantidadKg !== dato.cantidadKg
                    ) {
                        throw new Error(
                            `La venta ${dato.numeroVenta} ya existe, pero su salida de fibra no coincide.`
                        );
                    }

                    continue;
                }

                if (movimientoExistente) {
                    throw new Error(
                        `Ya existe un movimiento con referencia ${dato.numeroVenta}. Revisar antes de continuar.`
                    );
                }

                if (stockDisponible < dato.cantidadKg) {
                    throw new Error(
                        `Stock insuficiente. Disponible: ${stockDisponible} kg. Requerido: ${dato.cantidadKg} kg.`
                    );
                }

                const fecha = new Date(`${dato.fecha}T12:00:00.000Z`);
                const importeTotal = dato.cantidadKg * dato.precioPorKg;

                const nuevaVenta = new Venta({
                    numeroVenta: dato.numeroVenta,
                    cliente: dato.cliente,
                    fecha,
                    cantidadKg: dato.cantidadKg,
                    precioPorKg: dato.precioPorKg,
                    importeTotal,
                    observaciones: dato.observaciones
                });

                await nuevaVenta.save({ session });
                nuevasVentas++;

                const salida = new MovimientoFibra({
                    tipo: 'Salida',
                    cantidadKg: dato.cantidadKg,
                    fecha,
                    referencia: dato.numeroVenta,
                    observaciones: 'Salida generada por venta de prueba'
                });

                await salida.save({ session });
                nuevasSalidas++;

                stockDisponible -= dato.cantidadKg;
            }
        });

        console.log('Carga de ventas finalizada correctamente.');
        console.log('Nuevas ventas:', nuevasVentas);
        console.log('Nuevas salidas de fibra:', nuevasSalidas);
        console.log('Fibra vendida en este archivo: 12.5 kg');
        console.log('Importe total previsto: S/ 583.50');

    } catch (error) {
        console.error('Error al cargar ventas:', error.message);
    } finally {
        if (session) await session.endSession();
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    }
};

cargarVentas();
