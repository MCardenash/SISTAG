const mongoose = require('mongoose');

const movimientoFibraSchema = new mongoose.Schema(
    {
        tipo: { type: String, required: true, enum: ['Entrada', 'Salida'] },
        especie: { type: String, enum: ['Ovino', 'Alpaca'], default: undefined },
        cantidadKg: { type: Number, required: true, min: 0.01 },
        fecha: { type: Date, required: true, default: Date.now },
        referencia: { type: String, trim: true, default: '' },
        observaciones: { type: String, trim: true, default: '' }
    },
    { timestamps: true }
);

module.exports = mongoose.model('MovimientoFibra', movimientoFibraSchema);
