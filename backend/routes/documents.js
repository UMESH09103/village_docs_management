const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Document = require('../models/Document');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Multer configuration
const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.includes('pdf')) {
      return cb(new Error('Only PDFs are allowed'));
    }
    cb(null, true);
  },
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

// GET all documents (sarpanch sees all, farmer sees own)
const getDocuments = async (req, res, next) => {
  try {
    let documents;
    if (req.user.role === 'sarpanch') {
      documents = await Document.find().populate('userId', 'name email');
    } else {
      documents = await Document.find({ userId: req.user.id }).populate('userId', 'name email');
    }
    res.json(documents);
  } catch (err) {
    next(err);
  }
};

// POST upload a new document
const uploadDocument = async (req, res, next) => {
  try {
    const { title, description } = req.body;
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const document = new Document({
      title: title || 'Untitled Document',
      description: description || '',
      filename: req.file.filename,
      userId: req.user.id,
      status: 'Pending',
    });

    await document.save();
    res.status(201).json({ success: true, document });
  } catch (err) {
    next(err);
  }
};

// GET view document file
const viewDocument = (req, res) => {
  const filePath = path.join(__dirname, '..', 'uploads', req.params.filename);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ message: 'File not found' });
  }
  res.sendFile(filePath);
};

// Routes
router.get('/', protect, getDocuments);
router.post('/', protect, upload.single('file'), uploadDocument);
router.get('/view/:filename', viewDocument);

module.exports = router;
