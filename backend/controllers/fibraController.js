const MovimientoFibra = require('../models/MovimientoFibra');

const calcularInventario = (movimientos) => {
    const crear = () => ({ entradasKg: 0, salidasKg: 0, disponibleKg: 0 });
    const porEspecie = { Ovino: crear(), Alpaca: crear(), SinClasificar: crear() };
    for (const m of movimientos) {
        const especie = ['Ovino', 'Alpaca'].includes(m.especie) ? m.especie : 'SinClasificar';
        const campo = m.tipo === 'Entrada' ? 'entradasKg' : 'salidasKg';
        porEspecie[especie][campo] += Number(m.cantidadKg || 0);
    }
    for (const item of Object.values(porEspecie)) item.disponibleKg = item.entradasKg - item.salidasKg;
    const total = crear();
    for (const item of Object.values(porEspecie)) {
        total.entradasKg += item.entradasKg; total.salidasKg += item.salidasKg;
    }
    total.disponibleKg = total.entradasKg - total.salidasKg;
    const redondear = obj => Object.fromEntries(Object.entries(obj).map(([k,v]) => [k, Number(v.toFixed(2))]));
    return { ...redondear(total), porEspecie: Object.fromEntries(Object.entries(porEspecie).map(([k,v]) => [k, redondear(v)])) };
};

const registrarMovimiento = async (req, res) => {
    try {
        const { tipo, especie, cantidadKg, fecha, referencia, observaciones } = req.body;
        if (!tipo || cantidadKg === undefined || cantidadKg === '' || !fecha) return res.status(400).json({ mensaje: 'Tipo, cantidad y fecha son obligatorios.' });
        if (tipo === 'Entrada') return res.status(400).json({ mensaje: 'Las entradas de fibra se registran automáticamente al registrar una esquila.' });
        if (tipo !== 'Salida') return res.status(400).json({ mensaje: 'El tipo de movimiento debe ser Salida.' });
        if (!['Ovino', 'Alpaca'].includes(especie)) return res.status(400).json({ mensaje: 'Selecciona una especie válida para registrar la salida.' });
        const cantidad = Number(cantidadKg); const fechaMovimiento = new Date(fecha);
        if (!Number.isFinite(cantidad) || cantidad <= 0) return res.status(400).json({ mensaje: 'La cantidad debe ser mayor que cero.' });
        if (Number.isNaN(fechaMovimiento.getTime()) || fechaMovimiento > new Date()) return res.status(400).json({ mensaje: 'La fecha del movimiento no es válida.' });
        const movimientos = await MovimientoFibra.find({ especie });
        const stock = calcularInventario(movimientos).disponibleKg;
        if (cantidad > stock) return res.status(400).json({ mensaje: `Stock insuficiente de ${especie}. Disponible: ${stock.toFixed(2)} kg.` });
        const movimiento = await MovimientoFibra.create({ tipo: 'Salida', especie, cantidadKg: cantidad, fecha: fechaMovimiento, referencia, observaciones });
        return res.status(201).json({ mensaje: 'Salida de fibra registrada correctamente.', movimiento });
    } catch (error) { return res.status(500).json({ mensaje: 'Error al registrar la salida de fibra.', error: error.message }); }
};

const listarMovimientos = async (req, res) => {
    try { return res.status(200).json(await MovimientoFibra.find().sort({ fecha: -1 })); }
    catch (error) { return res.status(500).json({ mensaje: 'Error al consultar los movimientos.', error: error.message }); }
};

const obtenerInventario = async (req, res) => {
    try {
        const movimientos = await MovimientoFibra.find();
        const inventario = calcularInventario(movimientos);
        return res.status(200).json({ ...inventario, inventario });
    } catch (error) { return res.status(500).json({ mensaje: 'Error al calcular el inventario.', error: error.message }); }
};

module.exports = { registrarMovimiento, listarMovimientos, obtenerInventario };
