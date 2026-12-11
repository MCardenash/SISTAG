
const express = require('express');
const router = express.Router();

const {
    registrarSocio,
    listarSocios,
    consultarSocio,
    actualizarSocio,
    cambiarEstadoSocio
} = require('../controllers/socioController');

// Registrar socio
router.post('/', registrarSocio);

// Listar socios
router.get('/', listarSocios);

// Consultar socio por ID
router.get('/:id', consultarSocio);

// Actualizar datos
router.put('/:id', actualizarSocio);

// Cambiar estado
router.patch('/:id/estado', cambiarEstadoSocio);

module.exports = router;
