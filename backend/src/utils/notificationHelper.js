const Notification = require("../models/Notification");

const createNotification = async ({
  jobId,
  recipient,
  sender = null,
  type,
  message,
  task = null,
  project = null,
}) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { jobId },
      {
        $setOnInsert: {
          jobId,
          recipient,
          sender,
          type,
          message,
          task,
          project,
        },
      },
      {
        returnDocument: "after",
        upsert: true,
        runValidators: true,
      },
    );

    return notification;
  } catch (error) {
    console.error("Notification creation failed:", error.message);
    return null;
  }
};

module.exports = createNotification;
