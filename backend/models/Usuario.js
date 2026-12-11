
const mongoose = require('mongoose');

const usuarioSchema = new mongoose.Schema(
    {
        nombre: {
            type: String,
            required: true,
            trim: true
        },

        correo: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true,
            minlength: 8
        },

        rol: {
            type: String,
            enum: ['Administrador', 'Operador'],
            default: 'Operador'
        },

        estado: {
            type: String,
            enum: ['Activo', 'Inactivo'],
            default: 'Activo'
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('Usuario', usuarioSchema);
