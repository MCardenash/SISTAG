
const Socio = require('../models/Socio');

// Registrar un nuevo socio
const registrarSocio = async (req, res) => {
    try {
        const { dni, nombres, telefono, direccion, fechaIncorporacion } = req.body;

        if (!dni || !nombres || !telefono || !direccion || !fechaIncorporacion) {
            return res.status(400).json({
                mensaje: 'Todos los campos son obligatorios.'
            });
        }

        if (!/^\d{8}$/.test(dni.trim())) {
            return res.status(400).json({
                mensaje: 'El DNI debe contener exactamente 8 dígitos.'
            });
        }

        const socioExistente = await Socio.findOne({ dni: dni.trim() });

        if (socioExistente) {
            return res.status(400).json({
                mensaje: 'Ya existe un socio registrado con ese DNI.'
            });
        }

        const nuevoSocio = new Socio({
            dni: dni.trim(),
            nombres,
            telefono,
            direccion,
            fechaIncorporacion
        });

        await nuevoSocio.save();

        res.status(201).json({
            mensaje: 'Socio registrado correctamente.',
            socio: nuevoSocio
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al registrar el socio.',
            error: error.message
        });
    }
};

// Listar todos los socios
const listarSocios = async (req, res) => {
    try {
        const socios = await Socio.find().sort({ createdAt: -1 });

        res.status(200).json(socios);

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al consultar los socios.',
            error: error.message
        });
    }
};

// Consultar un socio por su ID
const consultarSocio = async (req, res) => {
    try {
        const socio = await Socio.findById(req.params.id);

        if (!socio) {
            return res.status(404).json({
                mensaje: 'Socio no encontrado.'
            });
        }

        res.status(200).json(socio);

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al consultar el socio.',
            error: error.message
        });
    }
};

// Actualizar los datos de un socio
const actualizarSocio = async (req, res) => {
    try {
        const socio = await Socio.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!socio) {
            return res.status(404).json({
                mensaje: 'Socio no encontrado.'
            });
        }

        res.status(200).json({
            mensaje: 'Socio actualizado correctamente.',
            socio
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al actualizar el socio.',
            error: error.message
        });
    }
};

// Cambiar estado del socio
const cambiarEstadoSocio = async (req, res) => {
    try {
        const { estado } = req.body;

        if (!['Activo', 'Inactivo'].includes(estado)) {
            return res.status(400).json({
                mensaje: 'El estado indicado no es válido.'
            });
        }

        const socio = await Socio.findByIdAndUpdate(
            req.params.id,
            { estado },
            { new: true, runValidators: true }
        );

        if (!socio) {
            return res.status(404).json({
                mensaje: 'Socio no encontrado.'
            });
        }

        res.status(200).json({
            mensaje: 'Estado del socio actualizado correctamente.',
            socio
        });

    } catch (error) {
        res.status(500).json({
            mensaje: 'Error al cambiar el estado del socio.',
            error: error.message
        });
    }
};

module.exports = {
    registrarSocio,
    listarSocios,
    consultarSocio,
    actualizarSocio,
    cambiarEstadoSocio
};
