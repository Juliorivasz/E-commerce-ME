// routes/order.routes.js
const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order.controller');
const verifyToken = require('../middlewares/verifyToken');
const { isAdmin } = require('../middlewares/checkRole');
const { checkOwnerOrAdmin } = require('../middlewares/checkAuth');

// Aplicar verificación de token a TODAS las rutas de pedidos
router.use(verifyToken);

// --- Rutas de Cliente ---

// POST /api/ordenes -> Crear pedido (Cliente)
router.post('/', orderController.createOrder);

// GET /api/ordenes/user/:usuarioId -> Pedidos de un usuario
router.get('/user/:usuarioId', checkOwnerOrAdmin, orderController.getOrdersByUser);

// GET /api/ordenes -> Listar todos los pedidos (Admin)
router.get('/', isAdmin, orderController.getAllOrders);

// GET /api/ordenes/stats -> Total de pedidos por estado (Admin)
router.get('/stats', isAdmin, orderController.getOrderStats);

// PATCH /api/ordenes/:id/status -> Actualizar estado (Admin)
router.patch('/:id/status', isAdmin, orderController.updateOrderStatus);

module.exports = router;