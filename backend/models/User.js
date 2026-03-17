const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const reviewSchema = new mongoose.Schema({
  reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String }
}, { timestamps: true });

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true },
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, trim: true },
  phone: { type: String, required: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['User', 'Admin'], default: 'User' },
  profileDetails: {
    bio: { type: String, default: '' },
    location: { type: String, default: '' },
    avatar: { type: String, default: '' }
  },
  skillsOffered: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Skill' }],
  skillsWanted: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Skill' }],
  portfolio: [{ type: String }],
  certificates: [{ 
    name: { type: String, required: true },
    url: { type: String, required: true },
    issuedAt: { type: Date, default: Date.now }
  }],
  points: { type: Number, default: 0 },
  isVerified: { type: Boolean, default: false },
  verificationDocument: { type: String, default: '' },
  reviews: [reviewSchema],
  averageRating: { type: Number, default: 0 },
  preferences: {
    theme: { type: String, enum: ['light', 'dark'], default: 'light' },
    language: { type: String, default: 'English' }
  },
  badges: [{ type: String }],
  reputationScore: { type: Number, default: 0 },
  resetPasswordOtp: { type: String },
  resetPasswordOtpExpiry: { type: Date }
}, { timestamps: true });

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Match password
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
