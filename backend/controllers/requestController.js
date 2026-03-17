const ExchangeRequest = require('../models/ExchangeRequest');
const User = require('../models/User');
const Notification = require('../models/Notification');

const createRequest = async (req, res) => {
  try {
    const { receiverId, offeredSkillId, requestedSkillId } = req.body;
    
    const newRequest = await ExchangeRequest.create({
      sender: req.user._id,
      receiver: receiverId,
      offeredSkill: offeredSkillId,
      requestedSkill: requestedSkillId
    });

    const notification = await Notification.create({
      user: receiverId,
      type: 'exchange_request',
      content: `${req.user.username} sent you a skill exchange request!`,
      relatedEntity: newRequest._id,
      onModel: 'ExchangeRequest'
    });

    const io = req.app.get('socketio');
    if (io) {
      io.to(receiverId.toString()).emit('new_notification', notification);
    }

    res.status(201).json(newRequest);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyRequests = async (req, res) => {
  try {
    const requests = await ExchangeRequest.find({
      $or: [{ sender: req.user._id }, { receiver: req.user._id }]
    })
    .populate('sender', 'username profileDetails')
    .populate('receiver', 'username profileDetails')
    .populate('offeredSkill', 'name category')
    .populate('requestedSkill', 'name category')
    .sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateRequestStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const exchangeRequest = await ExchangeRequest.findById(req.params.id);

    if (!exchangeRequest) {
      return res.status(404).json({ message: 'Request not found' });
    }

    if (exchangeRequest.receiver.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    exchangeRequest.status = status;
    const updatedRequest = await exchangeRequest.save();

    // If accepted, add points to both users maybe?
    if (status === 'Completed') {
        await User.findByIdAndUpdate(exchangeRequest.sender, { $inc: { points: 10 } });
        await User.findByIdAndUpdate(exchangeRequest.receiver, { $inc: { points: 10 } });
    }

    if (status === 'Accepted' || status === 'Rejected') {
      const notification = await Notification.create({
        user: exchangeRequest.sender,
        type: 'exchange_accepted', // reusing type for simplicity
        content: `Your exchange request to ${req.user.username} was ${status.toLowerCase()}.`,
        relatedEntity: exchangeRequest._id,
        onModel: 'ExchangeRequest'
      });
      const io = req.app.get('socketio');
      if (io) {
        io.to(exchangeRequest.sender.toString()).emit('new_notification', notification);
      }
    }

    res.json(updatedRequest);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createRequest, getMyRequests, updateRequestStatus };
