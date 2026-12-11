
const express = require('express');
const router = express.Router();

const {
    registrarMovimiento,
    listarMovimientos,
    obtenerInventario
} = require('../controllers/fibraController');

// Registrar una entrada o salida de fibra
router.post('/', registrarMovimiento);

// Consultar el inventario disponible
router.get('/inventario', obtenerInventario);

// Consultar el historial de movimientos
router.get('/', listarMovimientos);

module.exports = router;
