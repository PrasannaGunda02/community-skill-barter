const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  action: { type: String, required: true }, // e.g., 'Created Skill Post', 'Completed Exchange'
  description: { type: String },
  relatedEntity: { type: mongoose.Schema.Types.ObjectId },
  onModel: { type: String, enum: ['SkillPost', 'ExchangeRequest', 'Resource', 'User'] }
}, { timestamps: true });

module.exports = mongoose.model('ActivityLog', activityLogSchema);
