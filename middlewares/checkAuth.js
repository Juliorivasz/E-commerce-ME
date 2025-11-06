// middlewares/checkAuth.js

const Review = require('../models/Review');

/**
 * Middleware para verificar si el usuario autenticado
 * es el dueño del recurso (basado en :usuarioId) o es admin.
 */
const checkOwnerOrAdmin = (req, res, next) => {
  const userIdFromToken = req.user.id;
  const userIdFromParams = req.params.usuarioId;
  const userRole = req.user.rol;

  if (userIdFromToken === userIdFromParams || userRole === 'admin') {
    return next();
  } else {
    return res.status(403).json({ 
      success: false, 
      error: 'Acceso denegado. No tienes permiso para acceder a este recurso.' 
    });
  }
};

/**
 * Middleware para verificar si el usuario autenticado
 * es el dueño de la reseña (basado en :id) o es admin.
 */
const checkReviewOwnerOrAdmin = async (req, res, next) => {
  try {
    const reviewId = req.params.id;
    const userIdFromToken = req.user.id;
    const userRole = req.user.rol;

    const review = await Review.findById(reviewId);

    if (!review) {
      return res.status(404).json({ success: false, error: 'Reseña no encontrada.' });
    }

    if (review.usuario.toString() === userIdFromToken || userRole === 'admin') {
      return next();
    } else {
      return res.status(403).json({ 
        success: false, 
        error: 'Acceso denegado. No eres el autor de esta reseña.' 
      });
    }
  } catch (error) {
    next(error);
  }
};

module.exports = { 
  checkOwnerOrAdmin,
  checkReviewOwnerOrAdmin
};