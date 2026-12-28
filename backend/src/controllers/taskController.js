const mongoose = require("mongoose");
const Task = require("../models/Task");
const Project = require("../models/Project");
const Workspace = require("../models/Workspace");
const User = require("../models/User");
const { redisClient, isRedisReady } = require("../config/redis");
const { getIO } = require("../socket/socket");
const logActivity = require("../utils/activityLogger");
const createNotification = require("../utils/notificationHelper");
const createTask = async (req, res) => {
  try {
    const { projectId } = req.params;

    const { title, description, assignedTo, priority, dueDate } = req.body;

    // Validate title
    if (!title) {
      return res.status(400).json({
        message: "Task title is required",
      });
    }

    // Find project
    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    // Find workspace
    const workspace = await Workspace.findById(project.workspace);

    if (!workspace) {
      return res.status(404).json({
        message: "Workspace not found",
      });
    }

    // Check membership
    const member = workspace.members.find(
      (member) => member.user.toString() === req.user.toString(),
    );

    if (!member) {
      return res.status(403).json({
        message: "You are not a member of this workspace",
      });
    }

    // Check assigned user
    if (assignedTo) {
      const assignedUser = await User.findById(assignedTo);

      if (!assignedUser) {
        return res.status(404).json({
          message: "Assigned user not found",
        });
      }

      const isAssignedUserMember = workspace.members.some(
        (member) => member.user.toString() === assignedTo.toString(),
      );

      if (!isAssignedUserMember) {
        return res.status(400).json({
          message: "Assigned user is not a workspace member",
        });
      }
    }

    // Create task
    const task = await Task.create({
      title,
      description,
      project: projectId,
      createdBy: req.user,
      assignedTo: assignedTo || null,
      priority: priority || "medium",
      dueDate: dueDate || null,
    });

    const cacheKey = `project:${projectId}:tasks`;
    if (isRedisReady()) {
      try {
        await redisClient.del(cacheKey);
      } catch (error) {
        console.error("Redis cache invalidation failed:", error.message);
      }
    }
    await task.populate("assignedTo", "name email");
    if (assignedTo) {
      const notificationQueue = require("../queues/notificationQueue");

      await notificationQueue.add(
        "task-assigned",
        {
          recipient: assignedTo,
          sender: req.user,
          type: "task_assigned",
          message: `You were assigned a task: "${task.title}"`,
          task: task._id,
          project: project._id,
        },
        {
          jobId: `task-assigned-${task._id}-${assignedTo}`,
        },
      );
    }
    const io = getIO();

    await logActivity({
      task: task._id,
      user: req.user,
      action: "created",
      details: `Created task "${task.title}"`,
    });

    io.to(`workspace:${project.workspace.toString()}`).emit(
      "taskCreated",
      task,
    );

    res.status(201).json({
      message: "Task created successfully",
      task,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};
const getProjectTasks = async (req, res) => {
  try {
    const { projectId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        message: "Invalid project ID",
      });
    }

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    const workspace = await Workspace.findById(project.workspace);

    const isMember = workspace.members.some(
      (member) => member.user.toString() === req.user.toString(),
    );

    if (!isMember) {
      return res.status(403).json({
        message: "You are not a member of this workspace",
      });
    }
    const cacheKey = `project:${projectId}:tasks`;
    let cachedTasks = null;
    if (isRedisReady()) {
      try {
        cachedTasks = await redisClient.get(cacheKey);
      } catch (error) {
        console.error("Redis cache read failed:", error.message);
      }
    }
    if (cachedTasks) {
      console.log("Redis cache HIT");
      return res.status(200).json({
        tasks: JSON.parse(cachedTasks),
      });
    }
    console.log("Redis cache MISS - fetching from MongoDB ");

    const tasks = await Task.find({
      project: projectId,
    })
      .populate("createdBy", "name email")
      .populate("assignedTo", "name email")
      .sort({ status: 1, order: 1 });

    if (isRedisReady()) {
      try {
        await redisClient.setEx(cacheKey, 300, JSON.stringify(tasks));
      } catch (error) {
        console.error("Redis cache write failed:", error.message);
      }
    }

    res.status(200).json({
      tasks,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};
const getTask = async (req, res) => {
  try {
    const { taskId } = req.params;

    const task = await Task.findById(taskId)
      .populate("createdBy", "name email")
      .populate("assignedTo", "name email")
      .populate("project", "name workspace");

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    const workspace = await Workspace.findById(task.project.workspace);

    const isMember = workspace.members.some(
      (member) => member.user.toString() === req.user.toString(),
    );

    if (!isMember) {
      return res.status(403).json({
        message: "You are not a member of this workspace",
      });
    }

    res.status(200).json({
      task,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};
const updateTask = async (req, res) => {
  try {
    const { taskId } = req.params;

    const { title, description, assignedTo, status, priority, dueDate } =
      req.body;

    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    const project = await Project.findById(task.project);

    const workspace = await Workspace.findById(project.workspace);

    const isMember = workspace.members.some(
      (member) => member.user.toString() === req.user.toString(),
    );

    if (!isMember) {
      return res.status(403).json({
        message: "You are not a member of this workspace",
      });
    }

    // Validate assigned user
    if (assignedTo !== undefined) {
      if (assignedTo === null || assignedTo === "") {
        task.assignedTo = null;
      } else {
        const assignedUser = await User.findById(assignedTo);

        if (!assignedUser) {
          return res.status(404).json({
            message: "Assigned user not found",
          });
        }

        const isWorkspaceMember = workspace.members.some(
          (member) => member.user.toString() === assignedTo.toString(),
        );

        if (!isWorkspaceMember) {
          return res.status(400).json({
            message: "Assigned user is not a workspace member",
          });
        }

        task.assignedTo = assignedTo;
      }
    }

    if (title !== undefined) {
      task.title = title;
    }

    if (description !== undefined) {
      task.description = description;
    }

    if (status !== undefined) {
      task.status = status;
    }
    if (priority !== undefined) {
      task.priority = priority;
    }

    if (dueDate !== undefined) {
      task.dueDate = dueDate;
    }

    await task.save();
    const cacheKey = `project:${task.project.toString()}:tasks`;
    if (isRedisReady()) {
      try {
        await redisClient.del(cacheKey);
      } catch (error) {
        console.error("Redis cache invalidation failed:", error.message);
      }
    }
    await task.populate("assignedTo", "name email");
    const io = getIO();

    io.to(`workspace:${project.workspace.toString()}`).emit(
      "taskUpdated",
      task,
    );
    res.status(200).json({
      message: "Task updated successfully",
      task,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};
const deleteTask = async (req, res) => {
  try {
    const { taskId } = req.params;

    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    const project = await Project.findById(task.project);

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    const workspace = await Workspace.findById(project.workspace);

    if (!workspace) {
      return res.status(404).json({
        message: "Workspace not found",
      });
    }

    const member = workspace.members.find(
      (member) => member.user.toString() === req.user.toString(),
    );

    if (!member) {
      return res.status(403).json({
        message: "You are not a member of this workspace",
      });
    }

    if (!["owner", "admin"].includes(member.role)) {
      return res.status(403).json({
        message: "You do not have permission to delete this task",
      });
    }

    await Task.findByIdAndDelete(taskId);

    const cacheKey = `project:${task.project.toString()}:tasks`;

    if (isRedisReady()) {
      try {
        await redisClient.del(cacheKey);
      } catch (error) {
        console.error("Redis cache invalidation failed:", error.message);
      }
    }

    const io = getIO();

    io.to(`workspace:${project.workspace.toString()}`).emit("taskDeleted", {
      taskId,
    });

    res.status(200).json({
      message: "Task deleted successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

const updateTaskPosition = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { status, order } = req.body;

    // 1. Find task
    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    const oldStatus = task.status;

    // 2. Find project
    const project = await Project.findById(task.project);

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    // 3. Find workspace
    const workspace = await Workspace.findById(project.workspace);

    if (!workspace) {
      return res.status(404).json({
        message: "Workspace not found",
      });
    }

    // 4. Check workspace membership
    const isMember = workspace.members.some(
      (member) => member.user.toString() === req.user.toString(),
    );

    if (!isMember) {
      return res.status(403).json({
        message: "You are not a member of this workspace",
      });
    }

    // 5. Validate status
    if (status !== undefined) {
      const validStatuses = ["todo", "in-progress", "review", "done"];

      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          message: "Invalid task status",
        });
      }

      task.status = status;
    }

    // 6. Validate order
    if (order !== undefined) {
      if (!Number.isInteger(order) || order < 0) {
        return res.status(400).json({
          message: "Invalid task order",
        });
      }

      task.order = order;
    }

    // 7. Save updated task
    await task.save();

    // 8. Invalidate Redis cache
    const cacheKey = `project:${task.project.toString()}:tasks`;

    if (isRedisReady()) {
      try {
        await redisClient.del(cacheKey);
      } catch (error) {
        console.error("Redis cache invalidation failed:", error.message);
      }
    }

    // 9. Log activity when status changes
    if (status !== undefined && oldStatus !== status) {
      await logActivity({
        task: task._id,
        user: req.user,
        action: "status_changed",
        details: `Changed status from "${oldStatus}" to "${status}"`,
      });
    }

    // 10. Populate assigned user
    await task.populate("assignedTo", "name email");

    // 11. Emit real-time update
    const io = getIO();

    io.to(`workspace:${project.workspace.toString()}`).emit(
      "taskUpdated",
      task,
    );

    // 12. Send response
    return res.status(200).json({
      message: "Task position updated successfully",
      task,
    });
  } catch (error) {
    console.error("Update task position error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};

module.exports = {
  createTask,
  getProjectTasks,
  getTask,
  updateTask,
  deleteTask,
  updateTaskPosition,
};
