// controllers/auth.controller.js
const User = require('../models/User');
const jwt = require('jsonwebtoken');

function generateToken(user) {
  return jwt.sign(
    { id: user._id, rol: user.rol },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );
}

const login = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email y contraseña son requeridos.' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, error: 'Credenciales inválidas.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, error: 'Credenciales inválidas.' });
    }

 
    const token = generateToken(user);

    res.status(200).json({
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

module.exports = {
  login,
  generateToken
};