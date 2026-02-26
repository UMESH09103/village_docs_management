const Document = require('../models/Document');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const storage = multer.diskStorage({
  destination: './uploads/',
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({ storage });

/**
 * @desc    Get all documents for the logged-in user
 */
exports.getDocuments = async (req, res) => {
  try {
    const userId = req.user.id;
    const documents = await Document.find({ userId }).select('title filename status description');

    res.status(200).json(documents || []);
  } catch (error) {
    console.error('Error fetching documents:', error);
    res.status(500).json({ message: 'Failed to fetch documents', error: error.message });
  }
};

/**
 * @desc    Upload a new document
 */
exports.uploadDocument = [
  upload.single('file'),
  async (req, res) => {
    try {
      const userId = req.user.id;
      const { title, description } = req.body;

      if (!req.file || !title || !description) {
        return res.status(400).json({ message: 'File, title, and description are required' });
      }

      const document = new Document({
        userId,
        title,
        filename: req.file.filename,
        description,
        status: 'Pending',
      });

      await document.save();
      res.status(201).json({ message: 'Document uploaded successfully', document });
    } catch (error) {
      console.error('Error uploading document:', error);
      res.status(500).json({ message: 'Failed to upload document', error: error.message });
    }
  },
];

/**
 * @desc    Update an existing document (title/description)
 */
exports.updateDocument = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { title, description } = req.body;

    const document = await Document.findById(id);
    if (!document) {
      return res.status(404).json({ message: 'Document not found' });
    }

    if (document.userId.toString() !== userId) {
      return res.status(403).json({ message: 'Unauthorized to update this document' });
    }

    document.title = title || document.title;
    document.description = description || document.description;
    await document.save();

    res.status(200).json({ message: 'Document updated successfully', document });
  } catch (error) {
    console.error('Error updating document:', error);
    res.status(500).json({ message: 'Failed to update document', error: error.message });
  }
};

/**
 * @desc    Delete a document
 */
exports.deleteDocument = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const document = await Document.findById(id);
    if (!document) {
      return res.status(404).json({ message: 'Document not found' });
    }

    if (document.userId.toString() !== userId) {
      return res.status(403).json({ message: 'Unauthorized to delete this document' });
    }

    // Delete the file from the uploads folder
    const filePath = path.join(__dirname, '..', 'uploads', document.filename);
    fs.unlink(filePath, (err) => {
      if (err) console.warn('File deletion warning:', err.message);
    });

    await Document.findByIdAndDelete(id);
    res.status(200).json({ message: 'Document deleted successfully' });
  } catch (error) {
    console.error('Error deleting document:', error);
    res.status(500).json({ message: 'Failed to delete document', error: error.message });
  }
};

/**
 * @desc    View a specific document file
 */
exports.viewDocument = async (req, res) => {
  try {
    const { filename } = req.params;
    const filePath = path.join(__dirname, '..', 'uploads', filename);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'File not found' });
    }

    res.sendFile(filePath);
  } catch (error) {
    console.error('Error viewing document:', error);
    res.status(500).json({ message: 'Failed to view document', error: error.message });
  }
};
