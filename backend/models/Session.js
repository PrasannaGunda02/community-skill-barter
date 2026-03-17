const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  exchangeRequest: { type: mongoose.Schema.Types.ObjectId, ref: 'ExchangeRequest', required: true },
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }],
  scheduledAt: { type: Date, required: true },
  status: { type: String, enum: ['Scheduled', 'Completed', 'Cancelled'], default: 'Scheduled' },
  videoLink: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Session', sessionSchema);
