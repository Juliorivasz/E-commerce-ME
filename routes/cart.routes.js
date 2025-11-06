// routes/cart.routes.js
const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cart.controller');
const verifyToken = require('../middlewares/verifyToken');
const { checkOwnerOrAdmin } = require('../middlewares/checkAuth');

// Aplicar verificación de token a TODAS las rutas de carrito
router.use(verifyToken);

// Aplicar verificación de dueño o admin a todas las rutas
router.use('/:usuarioId', checkOwnerOrAdmin);

// GET /api/carrito/:usuarioId -> Mostrar carrito
router.get('/:usuarioId', cartController.getCart);

// GET /api/carrito/:usuarioId/total -> Calcular total
router.get('/:usuarioId/total', cartController.getCartTotal);

// POST /api/carrito/:usuarioId/items -> Añadir/Actualizar item
router.post('/:usuarioId/items', cartController.addOrUpdateItem);

// DELETE /api/carrito/:usuarioId/items/:productoId -> Eliminar item
router.delete('/:usuarioId/items/:productoId', cartController.removeItem);

module.exports = router;