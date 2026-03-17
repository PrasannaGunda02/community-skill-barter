const mongoose = require('mongoose');

const skillPostSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    required: true,
  },
  tags: [{ 
    type: String, 
    trim: true 
  }],
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  skillType: {
    type: String,
    enum: ['offering', 'seeking'],
    required: true
  },
  image: {
    type: String, // URL to an uploaded image if any
    default: ''
  },
  isActive: {
    type: Boolean,
    default: true
  },
  skillLevel: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Beginner'
  },
  availability: {
    type: String,
    default: ''
  }
}, { timestamps: true });

// Add text indexes for search functionality
skillPostSchema.index({ title: 'text', description: 'text', tags: 'text' });
skillPostSchema.index({ category: 1 });
skillPostSchema.index({ author: 1 });

module.exports = mongoose.model('SkillPost', skillPostSchema);
