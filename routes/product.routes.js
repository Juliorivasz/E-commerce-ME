// routes/product.routes.js
const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const verifyToken = require('../middlewares/verifyToken');
const { isAdmin } = require('../middlewares/checkRole');

// --- Rutas Públicas (GET) ---

// GET /api/productos -> Listar productos con categoría
router.get('/', productController.getAllProducts);

// GET /api/productos/filtro -> Filtrar por precio
router.get('/filtro', productController.filterProducts);

// GET /api/productos/top -> Productos más reseñados
router.get('/top', productController.getTopReviewedProducts);

// GET /api/productos/:id -> Detalle de producto (Pública)
router.get('/:id', productController.getProductById);


// --- Rutas de Admin (POST, PUT, DELETE, PATCH) ---

// POST /api/productos -> Crear producto (Admin)
router.post('/', [verifyToken, isAdmin], productController.createProduct);

// PUT /api/productos/:id -> Actualizar producto (Admin)
router.put('/:id', [verifyToken, isAdmin], productController.updateProduct);

// DELETE /api/productos/:id -> Eliminar producto (Admin)
router.delete('/:id', [verifyToken, isAdmin], productController.deleteProduct);

// PATCH /api/productos/:id/stock -> Actualizar stock (Admin)
router.patch('/:id/stock', [verifyToken, isAdmin], productController.updateStock);

module.exports = router;