const Activity = require("../models/Activity");
const { getIO } = require("../socket/socket");

const logActivity = async ({
  task,
  user,
  action,
  details = ""
}) => {
  try {
    const activity = await Activity.create({
      task,
      user,
      action,
      details
    });

    await activity.populate("user", "name email");
    await activity.populate("task", "title");

    const io = getIO();

    io.emit("activityCreated", activity);

    return activity;
  } catch (error) {
    console.error(
      "Activity logging failed:",
      error.message
    );

    return null;
  }
};

module.exports = logActivity;