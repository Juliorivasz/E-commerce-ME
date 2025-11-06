// controllers/category.controller.js
const Category = require('../models/Category');
const Product = require('../models/Product');

// POST /api/categorias
const createCategory = async (req, res, next) => {
  const { nombre, descripcion } = req.body;
  try {
    if (!nombre) {
      return res.status(400).json({ success: false, error: 'El nombre es requerido.' });
    }
    const newCategory = new Category({ nombre, descripcion });
    await newCategory.save();
    res.status(201).json({ success: true, data: newCategory });
  } catch (error) {
    next(error);
  }
};

// GET /api/categorias
const getAllCategories = async (req, res, next) => {
  try {
    const categories = await Category.find();
    res.status(200).json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
};

// GET /api/categorias/:id
const getCategoryById = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, error: 'Categoría no encontrada' });
    }
    res.status(200).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

// PUT /api/categorias/:id
const updateCategory = async (req, res, next) => {
  try {
    const updatedCategory = await Category.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedCategory) {
      return res.status(404).json({ success: false, error: 'Categoría no encontrada' });
    }
    res.status(200).json({ success: true, data: updatedCategory });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/categorias/:id
const deleteCategory = async (req, res, next) => {
  try {
    const deletedCategory = await Category.findByIdAndDelete(req.params.id);
    if (!deletedCategory) {
      return res.status(404).json({ success: false, error: 'Categoría no encontrada' });
    }
    res.status(200).json({ success: true, data: { message: 'Categoría eliminada.' } });
  } catch (error) {
    next(error);
  }
};

// GET /api/categorias/stats
const getCategoryStats = async (req, res, next) => {
  try {
    const stats = await Product.aggregate([
      {
        $group: {
          _id: '$categoria',
          productCount: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'categories',
          localField: '_id',
          foreignField: '_id',
          as: 'categoryDetails'
        }
      },
      {
        $unwind: '$categoryDetails'
      },
      {
        $project: {
          _id: 0,
          categoryId: '$_id',
          categoryName: '$categoryDetails.nombre',
          productCount: 1
        }
      },
      {
        $sort: { productCount: -1 }
      }
    ]);

    res.status(200).json({ success: true, data: stats });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
  getCategoryStats
};