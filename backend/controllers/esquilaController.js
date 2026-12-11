const mongoose = require('mongoose');
const Esquila = require('../models/Esquila');
const Animal = require('../models/Animal');
const MovimientoFibra = require('../models/MovimientoFibra');

const registrarEsquila = async (req, res) => {
    let session;
    try {
        const { animal, fecha, pesoFibra, observaciones } = req.body;
        if (!animal || !fecha || pesoFibra === undefined || pesoFibra === '') {
            return res.status(400).json({ mensaje: 'Completa el animal, la fecha y el peso de fibra.' });
        }
        if (!mongoose.Types.ObjectId.isValid(animal)) {
            return res.status(400).json({ mensaje: 'El código del animal no es válido.' });
        }
        const peso = Number(pesoFibra);
        const fechaEsquila = new Date(fecha);
        if (!Number.isFinite(peso) || peso <= 0) return res.status(400).json({ mensaje: 'El peso de fibra debe ser mayor que cero.' });
        if (Number.isNaN(fechaEsquila.getTime()) || fechaEsquila > new Date()) return res.status(400).json({ mensaje: 'La fecha de esquila no es válida.' });

        session = await mongoose.startSession();
        let nuevaEsquila;
        await session.withTransaction(async () => {
            const animalExiste = await Animal.findById(animal).session(session);
            if (!animalExiste) { const e = new Error('El animal seleccionado no existe.'); e.status = 404; throw e; }
            if (animalExiste.estado !== 'Activo') { const e = new Error('Solo se pueden registrar esquilas de animales activos.'); e.status = 400; throw e; }
            const [creada] = await Esquila.create([{ animal, fecha: fechaEsquila, pesoFibra: peso, observaciones: observaciones || '' }], { session });
            nuevaEsquila = creada;
            await MovimientoFibra.create([{
                tipo: 'Entrada', especie: animalExiste.especie, cantidadKg: peso, fecha: fechaEsquila,
                referencia: `Esquila ${animalExiste.codigo}`,
                observaciones: observaciones || `Fibra obtenida del animal ${animalExiste.codigo}`
            }], { session });
        });
        return res.status(201).json({ mensaje: 'Esquila registrada y fibra incorporada al inventario correctamente.', esquila: nuevaEsquila });
    } catch (error) {
        console.error('Error al registrar esquila:', error.message);
        return res.status(error.status || 500).json({ mensaje: error.message || 'Error al registrar la esquila.' });
    } finally { if (session) await session.endSession(); }
};

const listarEsquilas = async (req, res) => {
    try {
        const esquilas = await Esquila.find().populate('animal', 'codigo especie raza sexo').sort({ fecha: -1 });
        return res.status(200).json(esquilas);
    } catch (error) { return res.status(500).json({ mensaje: 'Error al consultar los registros de esquila.' }); }
};

const listarEsquilasPorAnimal = async (req, res) => {
    try {
        const { animalId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(animalId)) return res.status(400).json({ mensaje: 'El identificador del animal no es válido.' });
        const esquilas = await Esquila.find({ animal: animalId }).populate('animal', 'codigo especie raza sexo').sort({ fecha: -1 });
        return res.status(200).json(esquilas);
    } catch (error) { return res.status(500).json({ mensaje: 'Error al consultar las esquilas del animal.' }); }
};

const obtenerProduccion = async (req, res) => {
    try {
        const esquilas = await Esquila.find().populate('animal', 'especie');
        const resumen = {
            totalKg: 0, totalEsquilas: esquilas.length,
            ovinoKg: 0, ovinoEsquilas: 0, alpacaKg: 0, alpacaEsquilas: 0,
            porEspecie: {
                Ovino: { totalKg: 0, totalEsquilas: 0 },
                Alpaca: { totalKg: 0, totalEsquilas: 0 },
                SinClasificar: { totalKg: 0, totalEsquilas: 0 }
            }
        };
        for (const item of esquilas) {
            const kg = Number(item.pesoFibra || 0);
            resumen.totalKg += kg;
            const especie = item.animal?.especie;
            const clave = especie === 'Ovino' ? 'Ovino' : especie === 'Alpaca' ? 'Alpaca' : 'SinClasificar';
            resumen.porEspecie[clave].totalKg += kg;
            resumen.porEspecie[clave].totalEsquilas += 1;
        }
        resumen.ovinoKg = resumen.porEspecie.Ovino.totalKg;
        resumen.ovinoEsquilas = resumen.porEspecie.Ovino.totalEsquilas;
        resumen.alpacaKg = resumen.porEspecie.Alpaca.totalKg;
        resumen.alpacaEsquilas = resumen.porEspecie.Alpaca.totalEsquilas;
        resumen.totalKg = Number(resumen.totalKg.toFixed(2));
        for (const item of Object.values(resumen.porEspecie)) item.totalKg = Number(item.totalKg.toFixed(2));
        return res.status(200).json(resumen);
    } catch (error) { return res.status(500).json({ mensaje: 'Error al consultar la producción de fibra.' }); }
};

module.exports = { registrarEsquila, listarEsquilas, listarEsquilasPorAnimal, obtenerProduccion };
