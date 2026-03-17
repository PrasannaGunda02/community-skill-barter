const mongoose = require('mongoose');

const skillRequestSchema = new mongoose.Schema({
  requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  requestedSkill: { type: String, required: true },
  description: { type: String, required: true },
  status: { type: String, enum: ['Open', 'Fulfilled', 'Closed'], default: 'Open' }
}, { timestamps: true });

module.exports = mongoose.model('SkillRequest', skillRequestSchema);
