// middlewares/checkRole.js

const checkRole = (roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.rol)) {
      return res.status(403).json({ 
        success: false, 
        error: 'No tienes permiso para realizar esta acción.' 
      });
    }
    next();
  }
}

const isAdmin = checkRole(['admin']);

module.exports = {
  checkRole,
  isAdmin
};