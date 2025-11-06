// controllers/review.controller.js
const Review = require('../models/Review');
const Order = require('../models/Order');

// POST /api/resenas
const createReview = async (req, res, next) => {
  const { producto, calificacion, comentario } = req.body;
  const usuario = req.user.id;

  try {
    const orderFound = await Order.findOne({
      usuario: usuario,
      "items.producto": producto,
      estado: "entregado"
    });

    if (!orderFound) {
      return res.status(403).json({
        success: false,
        error: "Acción prohibida. Solo puedes reseñar productos que hayas comprado y recibido."
      });
    }

    const reviewExists = await Review.findOne({ producto: producto, usuario: usuario });
    if (reviewExists) {
      return res.status(400).json({
        success: false,
        error: "Ya has enviado una reseña para este producto."
      });
    }

    const newReview = new Review({
      producto,
      usuario,
      calificacion,
      comentario
    });

    await newReview.save();
    res.status(201).json({ success: true, data: newReview });

  } catch (error) {
    next(error);
  }
};

// GET /api/resenas
const getAllReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find()
      .populate('usuario', 'nombre')
      .populate('producto', 'nombre marca');
    res.status(200).json({ success: true, data: reviews });
  } catch (error) {
    next(error);
  }
};

// GET /api/resenas/product/:productId
const getReviewsByProduct = async (req, res, next) => {
  try {
    const reviews = await Review.find({ producto: req.params.productId })
      .populate('usuario', 'nombre');
      
    res.status(200).json({ success: true, data: reviews });
  } catch (error) {
    next(error);
  }
};

// GET /api/resenas/top
const getAverageRatings = async (req, res, next) => {
  try {
    const stats = await Review.aggregate([
      {
        $group: {
          _id: '$producto',
          avgRating: { $avg: '$calificacion' },
          reviewCount: { $sum: 1 }
        }
      },
      {
        $sort: { avgRating: -1 }
      },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'productDetails'
        }
      },
      {
        $unwind: '$productDetails'
      },
      {
        $project: {
          _id: 0,
          productoId: '$_id',
          nombre: '$productDetails.nombre',
          marca: '$productDetails.marca',
          avgRating: { $round: ['$avgRating', 1] },
          reviewCount: 1
        }
      }
    ]);
    res.status(200).json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/resenas/:id
const deleteReview = async (req, res, next) => {
  try {
    const deletedReview = await Review.findByIdAndDelete(req.params.id);
    if (!deletedReview) {
      return res.status(404).json({ success: false, error: 'Reseña no encontrada' });
    }
    res.status(200).json({ success: true, data: { message: 'Reseña eliminada.' } });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReview,
  getAllReviews,
  getReviewsByProduct,
  getAverageRatings,
  deleteReview
};