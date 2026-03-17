const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['exchange_request', 'exchange_accepted', 'new_message', 'session_scheduled', 'system'], required: true },
  content: { type: String, required: true },
  relatedEntity: { type: mongoose.Schema.Types.ObjectId }, // Can be ExchangeRequest ID, Message ID, etc.
  onModel: { type: String, enum: ['ExchangeRequest', 'Message', 'Session', 'SkillPost'] },
  isRead: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
