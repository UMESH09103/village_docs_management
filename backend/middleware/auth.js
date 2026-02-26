const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET is not configured');
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        console.warn('User not found for token ID:', decoded.id);
        return res.status(401).json({ message: 'User not found' });
      }

      console.log('User authenticated:', { email: req.user.email, role: req.user.role });
      next();
    } catch (err) {
      console.error('Authentication error:', {
        message: err.message,
        stack: err.stack,
        token: token ? 'Present' : 'Absent',
      });
      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({ message: 'Token expired' });
      }
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  } else {
    console.warn('No authorization header found');
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
};

module.exports = { protect };