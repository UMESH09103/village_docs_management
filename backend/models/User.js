const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: [true, 'Email already exists'],
    trim: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    trim: true,
  },
  role: {
    type: String,
    enum: {
      values: ['farmer', 'sarpanch'],
      message: 'Role must be either "farmer" or "sarpanch"',
    },
    default: 'farmer',
  },
  aadhaarNumber: {
    type: String,
    required: [function () { return this.role === 'farmer'; }, 'Aadhaar number is required for farmers'],
    validate: {
      validator: function (v) { return /^\d{12}$/.test(v); },
      message: 'Aadhaar number must be exactly 12 digits',
    },
    trim: true,
  },
});

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    console.error('User schema pre-save error:', {
      message: err.message,
      stack: err.stack,
    });
    next(err);
  }
});

// Method to compare passwords with logging
userSchema.methods.comparePassword = async function (candidatePassword) {
  try {
    const isMatch = await bcrypt.compare(candidatePassword, this.password);
    if (!isMatch) {
      console.warn('Password comparison failed for user:', this.email);
    }
    return isMatch;
  } catch (err) {
    console.error('User password comparison error:', {
      message: err.message,
      stack: err.stack,
      userEmail: this.email,
    });
    throw err;
  }
};

// Method to return safe user data (excluding password)
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);