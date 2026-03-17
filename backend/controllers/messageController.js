const Message = require('../models/Message');

const getChatHistory = async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user._id;

    const messages = await Message.find({
      $or: [
        { sender: currentUserId, receiver: userId },
        { sender: userId, receiver: currentUserId }
      ]
    }).sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const saveMessage = async (req, res) => {
  try {
    const { receiverId, content } = req.body;
    
    const message = await Message.create({
      sender: req.user._id,
      receiver: receiverId,
      content
    });

    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteMessages = async (req, res) => {
  try {
    const { messageIds } = req.body;
    await Message.deleteMany({
      _id: { $in: messageIds },
      $or: [{ sender: req.user._id }, { receiver: req.user._id }]
    });
    res.json({ message: 'Messages deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getChatHistory, saveMessage, deleteMessages };
