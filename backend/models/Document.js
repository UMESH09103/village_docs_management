const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  title: {
    type: String,
    trim: true,
    default: 'Untitled Document',
  },
  description: {
    type: String,
    trim: true,
  },
  filename: {
    type: String,
    required: [true, 'Filename is required'],
    trim: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

documentSchema.pre('save', function (next) {
  if (this.isNew) {
    console.log('Creating new document:', {
      title: this.title,
      filename: this.filename,
      userId: this.userId,
    });
  }
  next();
});

documentSchema.post('save', function (error, doc, next) {
  if (error) {
    console.error('Document save error:', {
      message: error.message,
      code: error.code,
      document: doc ? doc.toJSON() : 'N/A',
    });
  }
  next();
});

// Method to return safe document data (excluding internal fields)
documentSchema.methods.toJSON = function () {
  const obj = this.toObject();
  // Optionally exclude fields if needed (e.g., internal metadata)
  return obj;
};

module.exports = mongoose.model('Document', documentSchema);