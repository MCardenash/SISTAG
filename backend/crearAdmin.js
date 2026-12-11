require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Usuario = require('./models/Usuario');

const crearAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        const correo = '40703349@continental.edu.pe';
        const password = '87654321';
        const nombre = 'Administrador SISTAG';

        const passwordHash = await bcrypt.hash(password, 10);

        let usuario = await Usuario.findOne({ correo });

        if (usuario) {
            usuario.nombre = nombre;
            usuario.password = passwordHash;
            usuario.rol = 'Administrador';
            usuario.estado = 'Activo';
        } else {
            usuario = new Usuario({
                nombre,
                correo,
                password: passwordHash,
                rol: 'Administrador',
                estado: 'Activo'
            });
        }

        await usuario.save();

        console.log('Administrador creado correctamente.');
    } catch (error) {
        console.error('Error:', error.message);
    } finally {
        await mongoose.disconnect();
    }
};

crearAdmin();