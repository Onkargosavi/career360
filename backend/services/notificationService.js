const Notification = require('../models/Notification');

const createNotification = async ({ userId, type = 'system', title, message, link = '' }) => {
  try {
    return await Notification.create({
      user: userId,
      type,
      title,
      message,
      link,
    });
  } catch (err) {
    // Non-blocking: notification failure shouldn't crash primary operation
    console.error('Failed to create notification:', err.message);
    return null;
  }
};

module.exports = { createNotification };
