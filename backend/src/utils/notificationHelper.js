const Notification = require("../models/Notification");

const createNotification = async ({
  recipient,
  sender = null,
  type,
  message,
  task = null,
  project=null
}) => {
  try {
    const notification = await Notification.create({
      recipient,
      sender,
      type,
      message,
      task,
      project
    });

    return notification;
  } catch (error) {
    console.error(
      "Notification creation failed:",
      error.message
    );

    return null;
  }
};

module.exports = createNotification;