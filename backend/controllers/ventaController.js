const Venta = require('../models/Venta');
const MovimientoFibra = require('../models/MovimientoFibra');
const Animal = require('../models/Animal');
const mongoose = require('mongoose');

const registrarVenta = async (req, res) => {
    let session;
    try {
        const { tipoVenta = 'Fibra', especie, animal: animalId, cliente, fecha, cantidadKg, precioPorKg, importeTotal: importeIngresado, observaciones } = req.body;
        if (!cliente || !String(cliente).trim() || !fecha) return res.status(400).json({ mensaje: 'Cliente y fecha son obligatorios.' });
        if (!['Fibra', 'Ganado'].includes(tipoVenta)) return res.status(400).json({ mensaje: 'El tipo de venta no es válido.' });
        if (!['Ovino', 'Alpaca'].includes(especie)) return res.status(400).json({ mensaje: 'Selecciona una especie válida.' });
        const fechaVenta = new Date(fecha);
        if (Number.isNaN(fechaVenta.getTime()) || fechaVenta > new Date()) return res.status(400).json({ mensaje: 'La fecha de venta no es válida.' });
        const numeroVenta = `V-${Date.now()}`;
        session = await mongoose.startSession();
        let respuesta;
        await session.withTransaction(async () => {
            if (tipoVenta === 'Fibra') {
                const cantidad = Number(cantidadKg); const precio = Number(precioPorKg);
                if (!Number.isFinite(cantidad) || cantidad <= 0 || !Number.isFinite(precio) || precio <= 0) { const e = new Error('La cantidad y el precio por kilogramo deben ser mayores que cero.'); e.status = 400; throw e; }
                const movimientos = await MovimientoFibra.find({ especie }).session(session);
                const entradas = movimientos.filter(m => m.tipo === 'Entrada').reduce((s,m) => s + Number(m.cantidadKg), 0);
                const salidas = movimientos.filter(m => m.tipo === 'Salida').reduce((s,m) => s + Number(m.cantidadKg), 0);
                const disponible = entradas - salidas;
                if (cantidad > disponible) { const e = new Error(`Stock insuficiente de ${especie}. Disponible: ${disponible.toFixed(2)} kg.`); e.status = 400; throw e; }
                const importeTotal = Math.round(cantidad * precio * 100) / 100;
                await Venta.create([{ numeroVenta, tipoVenta, especie, cliente: String(cliente).trim(), fecha: fechaVenta, cantidadKg: cantidad, precioPorKg: precio, importeTotal, observaciones: observaciones || '' }], { session });
                await MovimientoFibra.create([{ tipo: 'Salida', especie, cantidadKg: cantidad, fecha: fechaVenta, referencia: numeroVenta, observaciones: `Venta de fibra a ${String(cliente).trim()}` }], { session });
                respuesta = { numeroVenta, tipoVenta, especie, cantidadKg: cantidad, precioPorKg: precio, importeTotal };
            } else {
                if (!mongoose.Types.ObjectId.isValid(animalId)) { const e = new Error('Selecciona un animal válido.'); e.status = 400; throw e; }
                const precio = Number(importeIngresado);
                if (!Number.isFinite(precio) || precio <= 0) { const e = new Error('El precio de venta del animal debe ser mayor que cero.'); e.status = 400; throw e; }
                const animal = await Animal.findOneAndUpdate({ _id: animalId, especie, estado: 'Activo' }, { $set: { estado: 'Vendido' } }, { new: true, session });
                if (!animal) { const e = new Error('El animal ya no está disponible, no existe o no corresponde a la especie seleccionada. Actualiza la lista e inténtalo nuevamente.'); e.status = 400; throw e; }
                await Venta.create([{ numeroVenta, tipoVenta, especie, animal: animal._id, cliente: String(cliente).trim(), fecha: fechaVenta, importeTotal: Math.round(precio * 100) / 100, observaciones: observaciones || '' }], { session });
                respuesta = { numeroVenta, tipoVenta, especie, animal: { _id: animal._id, codigo: animal.codigo }, importeTotal: Math.round(precio * 100) / 100 };
            }
        });
        return res.status(201).json({ mensaje: tipoVenta === 'Ganado' ? 'Venta registrada. El animal pasó a estado Vendido.' : 'Venta registrada y stock de fibra actualizado.', ...respuesta });
    } catch (error) {
        console.error('Error al registrar venta:', error.message);
        return res.status(error.status || 500).json({ mensaje: error.message || 'Error al registrar la venta.' });
    } finally { if (session) await session.endSession(); }
};

const listarVentas = async (req, res) => {
    try { const ventas = await Venta.find().populate('animal', 'codigo especie raza').sort({ fecha: -1 }); return res.status(200).json(ventas); }
    catch (error) { return res.status(500).json({ mensaje: 'Error al consultar las ventas.', error: error.message }); }
};

const obtenerResumenVentas = async (req, res) => {
    try {
        const ventas = await Venta.find();
        const resumen = { cantidadVendidaKg: 0, importeTotal: 0, numeroOperaciones: ventas.length, ventasFibra: 0, ventasGanado: 0 };
        for (const venta of ventas) {
            resumen.importeTotal += Number(venta.importeTotal || 0);
            if ((venta.tipoVenta || 'Fibra') === 'Fibra') { resumen.cantidadVendidaKg += Number(venta.cantidadKg || 0); resumen.ventasFibra += 1; }
            else resumen.ventasGanado += 1;
        }
        resumen.cantidadVendidaKg = Number(resumen.cantidadVendidaKg.toFixed(2));
        resumen.importeTotal = Number(resumen.importeTotal.toFixed(2));
        return res.status(200).json(resumen);
    } catch (error) { return res.status(500).json({ mensaje: 'Error al calcular el resumen de ventas.', error: error.message }); }
};

module.exports = { registrarVenta, listarVentas, obtenerResumenVentas };
