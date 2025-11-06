// routes/category.routes.js
const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/category.controller');
const verifyToken = require('../middlewares/verifyToken');
const { isAdmin } = require('../middlewares/checkRole');

// -- Rutas Públicas --

// GET /api/categorias -> Listar todas las categorías
router.get('/', categoryController.getAllCategories);

// GET /api/categorias/:id -> Ver detalle de categoría
router.get('/:id', categoryController.getCategoryById);

/* -- Rutas Privadas (Requieren autenticación) -- */

// Todas las rutas de categorías requieren ser Admin 
router.use(verifyToken, isAdmin);

// POST /api/categorias -> Crear categoría
router.post('/', categoryController.createCategory);


// GET /api/categorias/stats -> Stats de productos por categoría
router.get('/stats', categoryController.getCategoryStats);


// PUT /api/categorias/:id -> Actualizar categoría
router.put('/:id', categoryController.updateCategory);

// DELETE /api/categorias/:id -> Eliminar categoría
router.delete('/:id', categoryController.deleteCategory);

module.exports = router;