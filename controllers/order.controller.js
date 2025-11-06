// controllers/order.controller.js
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

// POST /api/ordenes
const createOrder = async (req, res, next) => {
  const { usuarioId, metodo_de_pago } = req.body;
  const userIdFromToken = req.user.id;

  try {
    if (usuarioId !== userIdFromToken) {
      return res.status(403).json({ success: false, error: 'No puedes crear pedidos para otro usuario.' });
    }

    const metodosValidos = ['tarjeta_credito', 'tarjeta_debito', 'efectivo', 'transferencia'];
    if (!metodo_de_pago || !metodosValidos.includes(metodo_de_pago)) {
      return res.status(400).json({
        success: false,
        error: 'Método de pago no válido. Opciones: ' + metodosValidos.join(', ')
      });
    }
    
    const cart = await Cart.findOne({ usuario: usuarioId }).populate('items.producto');
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, error: 'Tu carrito está vacío.' });
    }

    if (!metodo_de_pago) {
      return res.status(400).json({ success: false, error: 'El método de pago es requerido.' });
    }

    let totalGeneral = 0;
    const orderItems = [];

    for (const item of cart.items) {
      const product = item.producto;
      if (!product) {
        return res.status(404).json({ success: false, error: `Producto con ID ${item.producto} no encontrado.` });
      }

      if (product.stock < item.cantidad) {
        return res.status(400).json({ success: false, error: `Stock insuficiente para ${product.nombre}.` });
      }

      const subtotal = item.cantidad * product.precio;
      totalGeneral += subtotal;
      orderItems.push({
        producto: product._id,
        cantidad: item.cantidad,
        subtotal: subtotal
      });
    }

    const newOrder = new Order({
      usuario: usuarioId,
      items: orderItems,
      total: totalGeneral,
      metodo_de_pago: metodo_de_pago,
      estado: 'pendiente'
    });

    await newOrder.save();

    const stockUpdates = orderItems.map(item => {
      return Product.findByIdAndUpdate(item.producto, {
        $inc: { stock: -item.cantidad }
      });
    });
    await Promise.all(stockUpdates);

    cart.items = [];
    await cart.save();

    res.status(201).json({ success: true, data: newOrder });

  } catch (error) {
    next(error);
  }
};

// GET /api/ordenes
const getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate('usuario', 'nombre email')
      .sort({ fecha_pedido: -1 });
    res.status(200).json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
};

// GET /api/ordenes/user/:usuarioId
const getOrdersByUser = async (req, res, next) => {
  try {
    const orders = await Order.find({ usuario: req.params.usuarioId })
      .populate('items.producto', 'nombre marca')
      .sort({ fecha_pedido: -1 });

    if (!orders) {
      return res.status(404).json({ success: false, error: 'No se encontraron pedidos para este usuario.' });
    }
    res.status(200).json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
};

// GET /api/ordenes/stats
const getOrderStats = async (req, res, next) => {
  try {
    const stats = await Order.aggregate([
      {
        $group: {
          _id: '$estado',
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          _id: 0,
          estado: '$_id',
          totalPedidos: '$count'
        }
      }
    ]);

    res.status(200).json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/ordenes/:id/status
const updateOrderStatus = async (req, res, next) => {
  const { estado } = req.body;
  
  const allowedStates = ['pendiente', 'procesando', 'enviado', 'entregado', 'cancelado'];
  if (!estado || !allowedStates.includes(estado)) {
    return res.status(400).json({ success: false, error: 'Estado no válido.' });
  }

  try {
    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.id,
      { $set: { estado: estado } },
      { new: true }
    );

    if (!updatedOrder) {
      return res.status(404).json({ success: false, error: 'Pedido no encontrado.' });
    }
    res.status(200).json({ success: true, data: updatedOrder });
  } catch (error) {
    next(error);
  }
};


module.exports = {
  createOrder,
  getAllOrders,
  getOrdersByUser,
  getOrderStats,
  updateOrderStatus
};