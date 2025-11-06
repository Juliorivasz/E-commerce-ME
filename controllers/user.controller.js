// controllers/user.controller.js
const User = require('../models/User');
const Cart = require('../models/Cart');
const { generateToken } = require('./auth.controller');

// POST /api/users
const registerUser = async (req, res, next) => {
  const { nombre, email, password, direccion, telefono, rol } = req.body;

  try {
    if (!nombre || !email || !password) {
      return res.status(400).json({ success: false, error: 'Nombre, email y contraseña son requeridos.' });
    }
    
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, error: 'El email ya está registrado.' });
    }

    const user = new User({
      nombre,
      email,
      password,
      direccion,
      telefono,
      rol
    });

    await user.save();

    const newCart = new Cart({ usuario: user._id, items: [] });
    await newCart.save();

    const token = generateToken(user);

    res.status(201).json({
      success: true,
      data: {
        token,
        user: { id: user._id, nombre: user.nombre, email: user.email, rol: user.rol }
      }
    });

  } catch (error) {
    next(error);
  }
};

// GET /api/users
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password');
    res.status(200).json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
};

// GET /api/users/:id
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, error: 'Usuario no encontrado' });
    }
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/users/:id
const deleteUser = async (req, res, next) => {
  try {
    const deletedUser = await User.findByIdAndDelete(req.params.id);

    if (!deletedUser) {
      return res.status(404).json({ success: false, error: 'Usuario no encontrado' });
    }

    await Cart.deleteOne({ usuario: deletedUser._id });

    res.status(200).json({ success: true, data: { message: 'Usuario y su carrito eliminados.' } });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  getAllUsers,
  getUserById,
  deleteUser
};