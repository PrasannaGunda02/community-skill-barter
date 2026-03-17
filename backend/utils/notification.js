const Notification = require('../models/Notification');

const createNotification = async (userId, type, content, relatedEntity, onModel) => {
  try {
    const notification = new Notification({
      user: userId,
      type,
      content,
      relatedEntity,
      onModel
    });
    await notification.save();
    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
  }
};

module.exports = {
  createNotification
};
