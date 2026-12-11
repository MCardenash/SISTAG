
const mongoose = require('mongoose');

const socioSchema = new mongoose.Schema(
    {
        dni: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            match: /^\d{8}$/
        },
        nombres: {
            type: String,
            required: true,
            trim: true
        },
        telefono: {
            type: String,
            required: true,
            trim: true
        },
        direccion: {
            type: String,
            required: true,
            trim: true
        },
        fechaIncorporacion: {
            type: Date,
            required: true
        },
        estado: {
            type: String,
            enum: ['Activo', 'Inactivo'],
            default: 'Activo'
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model('Socio', socioSchema);
