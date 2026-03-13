const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const User = require('../models/User');
require('dotenv').config();

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Check if it's an admin or user token by trying both models
      const admin = await Admin.findById(decoded.id).select('-password');
      if (admin) {
        req.admin = admin;
        req.userType = 'admin';
      } else {
        const user = await User.findById(decoded.id).select('-password');
        if (user) {
          req.user = user;
          req.userType = 'user';
        } else {
          return res.status(401).json({
            success: false,
            message: 'Not authorized, user not found'
          });
        }
      }

      next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized, token failed'
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, no token'
    });
  }
};

const adminProtect = async (req, res, next) => {
  await protect(req, res, () => {
    if (req.userType !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied, admin only'
      });
    }
    next();
  });
};

module.exports = { protect, adminProtect };