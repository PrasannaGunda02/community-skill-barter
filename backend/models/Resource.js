const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  uploader: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  fileUrl: { type: String, required: true },
  fileType: { type: String, default: 'application/pdf' },
  size: { type: Number }
}, { timestamps: true });

resourceSchema.index({ title: 'text', description: 'text', category: 'text' });

module.exports = mongoose.model('Resource', resourceSchema);
