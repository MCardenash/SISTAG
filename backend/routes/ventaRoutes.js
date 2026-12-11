
const express = require('express');
const router = express.Router();

const {
    registrarVenta,
    listarVentas,
    obtenerResumenVentas
} = require('../controllers/ventaController');

// Registrar una venta
router.post('/', registrarVenta);

// Consultar resumen de ventas
router.get('/resumen', obtenerResumenVentas);

// Consultar historial de ventas
router.get('/', listarVentas);

module.exports = router;
