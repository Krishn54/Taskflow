const Comment = require("../models/Comment");
const { getIO } = require("../socket/socket");
const Task = require("../models/Task");
const Project = require("../models/Project");
const Workspace = require("../models/Workspace");
const logActivity = require("../utils/activityLogger");
const addComment = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({
        message: "Comment content is required"
      });
    }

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

    const comment = await Comment.create({
      content,
      task: taskId,
      user: req.user
    });

    await comment.populate("user", "name email");
    // Broadcast the new comment to all users in this workspace.
getIO()
  .to(`workspace:${workspace._id}`)
  .emit("newComment", {
    taskId,
    comment,
  });

    await logActivity({
      task: taskId,
      user: req.user,
      action: "comment_added",
      details: `Added comment to task "${task.title}"`
    });

    res.status(201).json({
      message: "Comment added successfully",
      comment
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error"
    });
  }
};
const getTaskComments = async (req, res) => {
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

    const comments = await Comment.find({
      task: taskId
    })
      .populate("user", "name email")
      .sort({ createdAt: 1 });

    res.status(200).json({
      comments
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error"
    });
  }
};

module.exports = {
  addComment,
  getTaskComments
};