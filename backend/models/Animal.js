
const mongoose = require('mongoose');

const animalSchema = new mongoose.Schema(
    {
        codigo: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            uppercase: true
        },

        especie: {
            type: String,
            required: true,
            enum: ['Ovino', 'Alpaca']
        },

        raza: {
            type: String,
            required: true,
            trim: true
        },

        sexo: {
            type: String,
            required: true,
            enum: ['Hembra', 'Macho']
        },

        nacimiento: {
            type: Date,
            required: true
        },

        estado: {
            type: String,
            enum: ['Activo', 'Vendido', 'Fallecido'],
            default: 'Activo'
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('Animal', animalSchema);
