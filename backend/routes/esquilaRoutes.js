
const express = require('express');
const router = express.Router();

const {
    registrarEsquila,
    listarEsquilas,
    listarEsquilasPorAnimal,
    obtenerProduccion
} = require('../controllers/esquilaController');

// Registrar una esquila
router.post('/', registrarEsquila);

// Consultar producción total
router.get('/produccion', obtenerProduccion);

// Consultar historial de esquilas de un animal
router.get('/animal/:animalId', listarEsquilasPorAnimal);

// Listar todas las esquilas
router.get('/', listarEsquilas);

module.exports = router;
