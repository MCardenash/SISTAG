
const express = require('express');
const router = express.Router();

const {
    registrarAnimal,
    listarAnimales,
    consultarAnimal,
    actualizarAnimal,
    cambiarEstadoAnimal
} = require('../controllers/animalController');

// Registrar un animal
router.post('/', registrarAnimal);

// Listar todos los animales
router.get('/', listarAnimales);

// Consultar un animal por ID
router.get('/:id', consultarAnimal);

// Actualizar los datos de un animal
router.put('/:id', actualizarAnimal);

// Cambiar el estado de un animal
router.patch('/:id/estado', cambiarEstadoAnimal);

module.exports = router;
