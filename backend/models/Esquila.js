
const mongoose = require('mongoose');

const esquilaSchema = new mongoose.Schema(
    {
        animal: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Animal',
            required: true
        },

        fecha: {
            type: Date,
            required: true
        },

        pesoFibra: {
            type: Number,
            required: true,
            min: 0.01
        },

        observaciones: {
            type: String,
            trim: true,
            default: ''
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('Esquila', esquilaSchema);
