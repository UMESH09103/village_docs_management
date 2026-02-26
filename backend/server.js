const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const cors = require('cors');
const { protect } = require('./middleware/auth');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true,
  optionsSuccessStatus: 200, // Some legacy browsers choke on 204
}));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Log loaded environment variables for debugging
console.log('Loaded environment variables:', {
  MONGO_URI: process.env.MONGO_URI ? 'Set' : 'Not set',
  PORT: process.env.PORT || 5000,
  JWT_SECRET: process.env.JWT_SECRET ? 'Set' : 'Not set',
  SARPANCH_CODE: process.env.SARPANCH_CODE || 'Not set',
});

// MongoDB connection with retry and detailed logging
const connectWithRetry = () => {
  mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/village_docs', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  }).then(() => {
    console.log('MongoDB connected successfully');
  }).catch((err) => {
    console.error('MongoDB connection error - Retrying in 5 seconds:', {
      message: err.message,
      code: err.code,
      stack: err.stack,
    });
    setTimeout(connectWithRetry, 5000); // Retry every 5 seconds
  });
};
connectWithRetry();

// Route handlers
app.use('/api/auth', require('./routes/auth'));
app.use('/api/documents', require('./routes/documents'));

// Secure file downloads with enhanced error handling and document validation
app.get('/uploads/:filename', protect, async (req, res) => {
  const filePath = path.join(__dirname, 'uploads', req.params.filename);
  try {
    const Document = require('./models/Document'); // Dynamically require Document model
    const userId = req.user.id; // Assumes protect sets req.user.id
    const document = await Document.findOne({ filename: req.params.filename, userId });

    if (!document) {
      return res.status(404).json({ message: 'File not found or unauthorized', error: 'Document not associated with user' });
    }

    res.download(filePath, req.params.filename, (err) => {
      if (err) {
        console.error('File download error:', { filename: req.params.filename, error: err.message });
        res.status(404).json({ message: 'File not found', error: err.message });
      }
    });
  } catch (error) {
    console.error('Error validating file download:', {
      message: error.message,
      code: error.code,
      stack: error.stack,
    });
    res.status(500).json({ message: 'Server error during file download', error: error.message });
  }
});

// Enhanced global error handler with authentication context
app.use((err, req, res, next) => {
  console.error('Global error handler:', {
    message: err.message,
    stack: err.stack,
    code: err.code,
    request: { method: req.method, url: req.url, body: req.body, user: req.user ? req.user.email : 'No user' },
  });
  const status = err.status || 500;
  res.status(status).json({
    message: status === 401 ? 'Authentication failed' : 'Server error occurred',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));