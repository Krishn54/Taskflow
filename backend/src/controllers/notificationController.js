const Notification = require("../models/Notification");

const getMyNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      recipient: req.user,
    })
      .populate("sender", "name email")
      .populate("task", "title")
      .populate("project", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({
      notifications,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};
const getUnreadNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      recipient: req.user,
      read: false,
    })
      .populate("sender", "name email")
      .populate("task", "title")
      .populate("project", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({
      notifications,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};
const markNotificationAsRead = async (req, res) => {
  try {
    const { notificationId } = req.params;

    const notification = await Notification.findById(notificationId);

    if (!notification) {
      return res.status(404).json({
        message: "Notification not found",
      });
    }

    if (notification.recipient.toString() !== req.user.toString()) {
      return res.status(403).json({
        message: "You are not the recipient of this notification",
      });
    }

    notification.read = true;
    await notification.save();

    res.status(200).json({
      message: "Notification marked as read",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

module.exports = {
  getMyNotifications,
  getUnreadNotifications,
  markNotificationAsRead,
};
