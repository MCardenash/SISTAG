const mongoose = require('mongoose');

const ventaSchema = new mongoose.Schema(
    {
        numeroVenta: { type: String, required: true, unique: true, trim: true, uppercase: true },
        tipoVenta: { type: String, enum: ['Fibra', 'Ganado'], default: 'Fibra' },
        especie: { type: String, enum: ['Ovino', 'Alpaca'] },
        animal: { type: mongoose.Schema.Types.ObjectId, ref: 'Animal' },
        cliente: { type: String, required: true, trim: true },
        fecha: { type: Date, required: true },
        cantidadKg: { type: Number, min: 0.01, required: function () { return (this.tipoVenta || 'Fibra') === 'Fibra'; } },
        precioPorKg: { type: Number, min: 0.01, required: function () { return (this.tipoVenta || 'Fibra') === 'Fibra'; } },
        importeTotal: { type: Number, required: true, min: 0.01 },
        observaciones: { type: String, trim: true, default: '' }
    },
    { timestamps: true }
);

module.exports = mongoose.model('Venta', ventaSchema);
