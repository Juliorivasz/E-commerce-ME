// controllers/product.controller.js
const Product = require('../models/Product');
const Review = require('../models/Review');


// POST /api/productos
const createProduct = async (req, res, next) => {
  try {
    const { nombre, descripcion, marca, precio, stock, categoria } = req.body;
    if (!nombre || !descripcion || !marca || !precio || !stock || !categoria) {
      return res.status(400).json({ success: false, error: 'Todos los campos son requeridos.' });
    }
    const newProduct = new Product(req.body);
    await newProduct.save();
    res.status(201).json({ success: true, data: newProduct });
  } catch (error) {
    next(error);
  }
};

// PUT /api/productos/:id
const updateProduct = async (req, res, next) => {
  try {
    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedProduct) {
      return res.status(404).json({ success: false, error: 'Producto no encontrado' });
    }
    res.status(200).json({ success: true, data: updatedProduct });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/productos/:id
const deleteProduct = async (req, res, next) => {
  try {
    const deletedProduct = await Product.findByIdAndDelete(req.params.id);
    if (!deletedProduct) {
      return res.status(404).json({ success: false, error: 'Producto no encontrado' });
    }
    await Review.deleteMany({ producto: req.params.id });
    res.status(200).json({ success: true, data: { message: 'Producto eliminado.' } });
  } catch (error) {
    next(error);
  }
};

// --- RUTAS PÚBLICAS (GET) ---

// GET /api/productos
const getAllProducts = async (req, res, next) => {
  try {
    const products = await Product.find().populate('categoria');
    res.status(200).json({ success: true, data: products });
  } catch (error) {
    next(error);
  }
};

// GET /api/productos/:id
const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate('categoria');
    if (!product) {
      return res.status(404).json({ success: false, error: 'Producto no encontrado' });
    }
    res.status(200).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

// GET /api/productos/filtro
const filterProducts = async (req, res, next) => {
  try {
    const { minPrice, maxPrice, marca } = req.query;
    
    let query = {};

    if (minPrice && maxPrice) {
      query.precio = { $gte: Number(minPrice), $lte: Number(maxPrice) };
    } else if (minPrice) {
      query.precio = { $gte: Number(minPrice) };
    } else if (maxPrice) {
      query.precio = { $lte: Number(maxPrice) };
    }

    if (marca) {
      query.marca = { $regex: new RegExp(marca, 'i') };
    }

    const products = await Product.find(query).populate('categoria');
    res.status(200).json({ success: true, data: products });

  } catch (error) {
    next(error);
  }
};

// GET /api/productos/top
const getTopReviewedProducts = async (req, res, next) => {
  try {
    const topProducts = await Review.aggregate([
      {
        $group: {
          _id: '$producto',
          reviewCount: { $sum: 1 }
        }
      },
      {
        $sort: { reviewCount: -1 }
      },
      {
        $limit: 5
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
        $lookup: {
          from: 'categories',
          localField: 'productDetails.categoria',
          foreignField: '_id',
          as: 'categoryDetails'
        }
      },
      {
        $unwind: '$categoryDetails'
      },
      {
        $project: {
          _id: '$productDetails._id',
          nombre: '$productDetails.nombre',
          marca: '$productDetails.marca',
          precio: '$productDetails.precio',
          categoria: '$categoryDetails.nombre',
          reviewCount: 1
        }
      }
    ]);

    res.status(200).json({ success: true, data: topProducts });
  } catch (error) {
    next(error);
  }
};


// --- RUTAS ESPECÍFICAS (Admin) ---

// PATCH /api/productos/:id/stock
const updateStock = async (req, res, next) => {
  try {
    const { stock } = req.body;
    if (stock === undefined || stock < 0) {
      return res.status(400).json({ success: false, error: 'El stock debe ser un número válido >= 0.' });
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: { stock: Number(stock) } },
      { new: true, runValidators: true }
    );

    if (!updatedProduct) {
      return res.status(404).json({ success: false, error: 'Producto no encontrado' });
    }
    res.status(200).json({ success: true, data: updatedProduct });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProduct,
  updateProduct,
  deleteProduct,
  getAllProducts,
  getProductById,
  filterProducts,
  getTopReviewedProducts,
  updateStock
};