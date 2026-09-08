const Activity = require("../models/Activity");
const Task = require("../models/Task");
const Project = require("../models/Project");
const Workspace = require("../models/Workspace");

const getTaskActivities = async (req, res) => {
  try {
    const { taskId } = req.params;

    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    const project = await Project.findById(task.project);

    const workspace = await Workspace.findById(
      project.workspace
    );

    const isMember = workspace.members.some(
      (member) =>
        member.user.toString() === req.user.toString()
    );

    if (!isMember) {
      return res.status(403).json({
        message: "You are not a member of this workspace"
      });
    }

    const activities = await Activity.find({
      task: taskId
    })
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      activities
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error"
    });
  }
};
const getMyActivities = async (req, res) => {
  try {
    const activities = await Activity.find({
      user: req.user
    })
      .populate("user", "name email")
      .populate("task", "title")
      .sort({ createdAt: -1 })
      .limit(20);

    res.status(200).json({
      activities
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error"
    });
  }
};
module.exports = {
  getTaskActivities,
  getMyActivities
};