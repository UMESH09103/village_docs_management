const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware to log environment variables for debugging
console.log('Loaded environment variables:', {
  SARPANCH_CODE: process.env.SARPANCH_CODE || 'Not set',
});

const register = async (req, res, next) => {
  const { name, email, password, role, aadhaarNumber, sarpanchCode } = req.body;
  console.log('Register request body:', { name, email, role, aadhaarNumber, sarpanchCode });

  try {
    // Validate required fields
    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'All fields (name, email, password, role) are required' });
    }

    // Validate Aadhaar for farmers
    if (role === 'farmer' && (!aadhaarNumber || !/^\d{12}$/.test(aadhaarNumber))) {
      return res.status(400).json({ message: 'Aadhaar number is required and must be 12 digits for farmers' });
    }

    // Validate Sarpanch code only for Sarpanch role
    if (role === 'sarpanch' && (!sarpanchCode || sarpanchCode !== process.env.SARPANCH_CODE)) {
      console.log('Sarpanch code validation failed. Received:', sarpanchCode, 'Expected:', process.env.SARPANCH_CODE);
      return res.status(403).json({ message: 'Invalid or missing Sarpanch code. Access denied.' });
    }

    // Check for existing user
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: 'User with this email already exists' });
    }

    // Create and save user
    const user = new User({ name, email, password, role, ...(role === 'farmer' && { aadhaarNumber }) });
    await user.save();

    // Generate token
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });

    console.log('User registered successfully:', { email, role });
    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: { id: user._id, email: user.email, role: user.role, name: user.name },
    });
  } catch (err) {
    console.error('Registration error:', {
      message: err.message,
      code: err.code,
      stack: err.stack,
      details: err.name === 'MongoError' ? 'Possible duplicate key or connection issue' : undefined,
    });
    next(err);
  }
};

const login = async (req, res, next) => {
  const { email, password, sarpanchCode } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Validate Sarpanch code only for Sarpanch role
    if (user.role === 'sarpanch' && (!sarpanchCode || sarpanchCode !== process.env.SARPANCH_CODE)) {
      console.log('Sarpanch code validation failed. Received:', sarpanchCode, 'Expected:', process.env.SARPANCH_CODE);
      return res.status(403).json({ message: 'Invalid or missing Sarpanch code. Access denied.' });
    }

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.json({
      user: { id: user._id, email: user.email, role: user.role, name: user.name },
      token,
    });
  } catch (err) {
    console.error('Login error:', { message: err.message, stack: err.stack });
    next(err);
  }
};

router.post('/register', register);
router.post('/login', login);

module.exports = router;