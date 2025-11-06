// routes/review.routes.js
const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/review.controller');
const verifyToken = require('../middlewares/verifyToken');
const { checkReviewOwnerOrAdmin } = require('../middlewares/checkAuth');

// --- Rutas Públicas (GET) ---

// GET /api/resenas -> Listar todas
router.get('/', reviewController.getAllReviews);

// GET /api/resenas/top -> Promedio de calificaciones
router.get('/top', reviewController.getAverageRatings);

// GET /api/resenas/product/:productId -> Reseñas de un producto
router.get('/product/:productId', reviewController.getReviewsByProduct);


// --- Rutas Protegidas ---

// POST /api/resenas -> Crear reseña 
router.post('/', verifyToken, reviewController.createReview);

// DELETE /api/resenas/:id -> Eliminar reseña
router.delete('/:id', [verifyToken, checkReviewOwnerOrAdmin], reviewController.deleteReview);

module.exports = router;