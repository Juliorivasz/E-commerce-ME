// controllers/cart.controller.js
const Cart = require('../models/Cart');
const Product = require('../models/Product');

const getCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ usuario: req.params.usuarioId })
      .populate('items.producto');

    if (!cart) {
      return res.status(404).json({ success: false, error: 'Carrito no encontrado' });
    }
    res.status(200).json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
};

const getCartTotal = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ usuario: req.params.usuarioId })
      .populate('items.producto', 'precio nombre');

    if (!cart) {
      return res.status(404).json({ success: false, error: 'Carrito no encontrado' });
    }

    let totalGeneral = 0;
    
    const itemsConSubtotal = cart.items.map(item => {
      if (!item.producto) {
        return { producto: 'Producto no disponible', subtotal: 0 };
      }
      const subtotal = item.cantidad * item.producto.precio;
      totalGeneral += subtotal;
      return {
        productoId: item.producto._id,
        nombre: item.producto.nombre,
        cantidad: item.cantidad,
        precioUnitario: item.producto.precio,
        subtotal: subtotal
      };
    });

    res.status(200).json({
      success: true,
      data: {
        items: itemsConSubtotal,
        totalGeneral: totalGeneral
      }
    });

  } catch (error) {
    next(error);
  }
};

// --- CRUD de Carrito ---

const addOrUpdateItem = async (req, res, next) => {
  const { productoId, cantidad } = req.body;
  const { usuarioId } = req.params;

  if (!productoId || cantidad === undefined) {
    return res.status(400).json({ success: false, error: 'productoId y cantidad son requeridos.' });
  }
  if (cantidad <= 0) {
    return res.status(400).json({ success: false, error: 'La cantidad debe ser mayor a 0.' });
  }

  try {
    const product = await Product.findById(productoId);
    if (!product) {
      return res.status(404).json({ success: false, error: 'Producto no encontrado.' });
    }
    if (product.stock < cantidad) { 
      return res.status(404).json({sucess: false, error: 'No hay stock suficiente'})
     }

    const cart = await Cart.findOne({ usuario: usuarioId });
    if (!cart) {
      return res.status(404).json({ success: false, error: 'Carrito no encontrado' });
    }

    const itemIndex = cart.items.findIndex(p => p.producto.toString() === productoId);

    if (itemIndex > -1) {
      await Cart.updateOne(
        { _id: cart._id, "items.producto": productoId },
        { $set: { "items.$.cantidad": cantidad } }
      );
    } else {
      await Cart.updateOne(
        { _id: cart._id },
        { $push: { items: { producto: productoId, cantidad: cantidad } } }
      );
    }
    
    const updatedCart = await Cart.findById(cart._id).populate('items.producto');
    res.status(200).json({ success: true, data: updatedCart });

  } catch (error) {
    next(error);
  }
};

const removeItem = async (req, res, next) => {
  const { usuarioId, productoId } = req.params;

  try {
    const updatedCart = await Cart.findOneAndUpdate(
      { usuario: usuarioId },
      { $pull: { items: { producto: productoId } } },
      { new: true }
    ).populate('items.producto');

    if (!updatedCart) {
      return res.status(404).json({ success: false, error: 'Carrito no encontrado' });
    }

    res.status(200).json({ success: true, data: updatedCart });
  } catch (error) {
    next(error);
  }
};


module.exports = {
  getCart,
  getCartTotal,
  addOrUpdateItem,
  removeItem
};