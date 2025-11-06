// routes/user.routes.js
const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const verifyToken = require('../middlewares/verifyToken');
const { isAdmin } = require('../middlewares/checkRole');

// POST /api/users -> Registrar usuario (Pública)
router.post('/', userController.registerUser);

// GET /api/users -> Listar todos los usuarios (Admin) 
router.get('/', [verifyToken, isAdmin], userController.getAllUsers);

// GET /api/users/:id -> Detalle de un usuario (Admin)
router.get('/:id', [verifyToken, isAdmin], userController.getUserById);

// DELETE /api/users/:id -> Eliminar usuario (Admin) 
router.delete('/:id', [verifyToken, isAdmin], userController.deleteUser);

module.exports = router;