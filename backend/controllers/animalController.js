
const Animal = require('../models/Animal');
const mongoose = require('mongoose');

// REGISTRAR ANIMAL
const registrarAnimal = async (req, res) => {
    try {
        const { codigo, especie, raza, sexo, nacimiento } = req.body;

        // Validar campos obligatorios
        if (!codigo || !especie || !raza || !sexo || !nacimiento) {
            return res.status(400).json({
                mensaje: 'Todos los campos son obligatorios.'
            });
        }

        const codigoNormalizado = String(codigo).trim().toUpperCase();

        // Verificar código duplicado
        const existe = await Animal.findOne({
            codigo: codigoNormalizado
        });

        if (existe) {
            return res.status(400).json({
                mensaje: 'El código del animal ya está registrado.'
            });
        }

        // Validar fecha de nacimiento
        const fechaNacimiento = new Date(nacimiento);

        if (
            Number.isNaN(fechaNacimiento.getTime()) ||
            fechaNacimiento > new Date()
        ) {
            return res.status(400).json({
                mensaje: 'La fecha de nacimiento no es válida.'
            });
        }

        const nuevoAnimal = new Animal({
            codigo: codigoNormalizado,
            especie,
            raza: String(raza).trim(),
            sexo,
            nacimiento: fechaNacimiento
        });

        await nuevoAnimal.save();

        return res.status(201).json({
            mensaje: 'Animal registrado correctamente.',
            animal: nuevoAnimal
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                mensaje: 'El código del animal ya está registrado.'
            });
        }

        return res.status(500).json({
            mensaje: 'Error al registrar el animal.',
            error: error.message
        });
    }
};

// LISTAR ANIMALES
const listarAnimales = async (req, res) => {
    try {
        const animales = await Animal.find()
            .sort({ createdAt: -1 });

        return res.status(200).json(animales);

    } catch (error) {
        return res.status(500).json({
            mensaje: 'Error al consultar los animales.',
            error: error.message
        });
    }
};

// CONSULTAR UN ANIMAL POR ID
const consultarAnimal = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                mensaje: 'El identificador del animal no es válido.'
            });
        }

        const animal = await Animal.findById(req.params.id);

        if (!animal) {
            return res.status(404).json({
                mensaje: 'Animal no encontrado.'
            });
        }

        return res.status(200).json(animal);

    } catch (error) {
        return res.status(500).json({
            mensaje: 'Error al consultar el animal.',
            error: error.message
        });
    }
};

// ACTUALIZAR ANIMAL
const actualizarAnimal = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                mensaje: 'El identificador del animal no es válido.'
            });
        }

        const { codigo, especie, raza, sexo, nacimiento } = req.body;

        if (!codigo || !especie || !raza || !sexo || !nacimiento) {
            return res.status(400).json({
                mensaje: 'Todos los campos son obligatorios.'
            });
        }

        const fechaNacimiento = new Date(nacimiento);

        if (
            Number.isNaN(fechaNacimiento.getTime()) ||
            fechaNacimiento > new Date()
        ) {
            return res.status(400).json({
                mensaje: 'La fecha de nacimiento no es válida.'
            });
        }

        const codigoNormalizado = String(codigo).trim().toUpperCase();

        // Verificar que el código no pertenezca a otro animal
        const codigoExiste = await Animal.findOne({
            codigo: codigoNormalizado,
            _id: { $ne: req.params.id }
        });

        if (codigoExiste) {
            return res.status(400).json({
                mensaje: 'El código ya pertenece a otro animal.'
            });
        }

        const animal = await Animal.findByIdAndUpdate(
            req.params.id,
            {
                codigo: codigoNormalizado,
                especie,
                raza: String(raza).trim(),
                sexo,
                nacimiento: fechaNacimiento
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!animal) {
            return res.status(404).json({
                mensaje: 'Animal no encontrado.'
            });
        }

        return res.status(200).json({
            mensaje: 'Animal actualizado correctamente.',
            animal
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                mensaje: 'El código del animal ya está registrado.'
            });
        }

        return res.status(500).json({
            mensaje: 'Error al actualizar el animal.',
            error: error.message
        });
    }
};

// CAMBIAR ESTADO DEL ANIMAL
const cambiarEstadoAnimal = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                mensaje: 'El identificador del animal no es válido.'
            });
        }

        const { estado } = req.body;

        const estadosPermitidos = [
            'Activo',
            'Vendido',
            'Fallecido'
        ];

        if (!estadosPermitidos.includes(estado)) {
            return res.status(400).json({
                mensaje: 'Estado no válido.'
            });
        }

        const animal = await Animal.findByIdAndUpdate(
            req.params.id,
            { estado },
            {
                new: true,
                runValidators: true
            }
        );

        if (!animal) {
            return res.status(404).json({
                mensaje: 'Animal no encontrado.'
            });
        }

        return res.status(200).json({
            mensaje: 'Estado del animal actualizado correctamente.',
            animal
        });

    } catch (error) {
        return res.status(500).json({
            mensaje: 'Error al cambiar el estado.',
            error: error.message
        });
    }
};

// EXPORTAR FUNCIONES
module.exports = {
    registrarAnimal,
    listarAnimales,
    consultarAnimal,
    actualizarAnimal,
    cambiarEstadoAnimal
};
