const Session = require('../models/Session');
const ExchangeRequest = require('../models/ExchangeRequest');
const { createNotification } = require('../utils/notification');
const crypto = require('crypto');

// Generate simple Jitsi meet link or similar free WebRTC link
const generateMeetingLink = () => {
    const meetId = crypto.randomBytes(8).toString('hex');
    return `https://meet.jit.si/SkillBarter_${meetId}`;
};

// @desc    Schedule a new session
// @route   POST /api/sessions
// @access  Private
const createSession = async (req, res) => {
  try {
    const { exchangeRequestId, scheduledAt } = req.body;

    const exchange = await ExchangeRequest.findById(exchangeRequestId);
    if (!exchange || exchange.status !== 'Accepted') {
      return res.status(400).json({ message: 'Valid accepted exchange request not found' });
    }

    if (exchange.sender.toString() !== req.user.id && exchange.receiver.toString() !== req.user.id) {
       return res.status(401).json({ message: 'Not authorized for this exchange' });
    }

    const participants = [exchange.sender, exchange.receiver];
    const videoLink = generateMeetingLink();

    const session = await Session.create({
      exchangeRequest: exchangeRequestId,
      participants,
      scheduledAt,
      videoLink
    });

    // Notify other participant
    const otherParticipant = participants.find(p => p.toString() !== req.user.id);
    await createNotification(
      otherParticipant,
      'session_scheduled',
      `A new session has been scheduled for your exchange.`,
      session._id,
      'Session'
    );

    res.status(201).json(session);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error creating session' });
  }
};

// @desc    Get user's sessions
// @route   GET /api/sessions
// @access  Private
const getSessions = async (req, res) => {
  try {
    const sessions = await Session.find({ participants: req.user.id })
      .populate('participants', 'username firstName lastName profileDetails.avatar')
      .populate({
        path: 'exchangeRequest',
        populate: [
          { path: 'offeredSkill' },
          { path: 'requestedSkill' }
        ]
      })
      .sort({ scheduledAt: 1 });

    res.json(sessions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching sessions' });
  }
};

module.exports = {
  createSession,
  getSessions
};
