const Task = require("../models/Task");
const Project = require("../models/Project");
const Workspace = require("../models/Workspace");
const User = require("../models/User");
const {getIO}=require("../socket/socket");
const logActivity = require("../utils/activityLogger");
const createNotification = require("../utils/notificationHelper");
const createTask = async (req, res) => {
  try {
    const { projectId } = req.params;

    const {
      title,
      description,
      assignedTo,
      priority,
      dueDate
    } = req.body;

    // Validate title
    if (!title) {
      return res.status(400).json({
        message: "Task title is required"
      });
    }

    // Find project
    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        message: "Project not found"
      });
    }

    // Find workspace
    const workspace = await Workspace.findById(
      project.workspace
    );

    if (!workspace) {
      return res.status(404).json({
        message: "Workspace not found"
      });
    }

    // Check membership
    const member = workspace.members.find(
      (member) =>
        member.user.toString() === req.user.toString()
    );

    if (!member) {
      return res.status(403).json({
        message: "You are not a member of this workspace"
      });
    }

    // Check assigned user
    if (assignedTo) {
      
      const assignedUser = await User.findById(assignedTo);

      if (!assignedUser) {
        return res.status(404).json({
          message: "Assigned user not found"
        });
      }

      const isAssignedUserMember = workspace.members.some(
        (member) =>
          member.user.toString() === assignedTo.toString()
      );

      if (!isAssignedUserMember) {
        return res.status(400).json({
          message: "Assigned user is not a workspace member"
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
      dueDate: dueDate || null
    });
    
    await task.populate("assignedTo", "name email");
    if (assignedTo) {
  const notification = await createNotification({
    recipient: assignedTo,
    sender: req.user,
    type: "task_assigned",
    message: `You were assigned a task: "${task.title}"`,
    task: task._id,
    project: project._id
  });

  if (notification) {
    const io = getIO();

    io.to(`user:${assignedTo}`).emit(
      "notificationCreated",
      notification
    );
  }
}
    const io = getIO();

io.to(`workspace:${project.workspace.toString()}`).emit(
  "taskCreated",
  task
);
    await logActivity({
     task: task._id,
     user: req.user,
     action: "created",
     details: `Created task "${task.title}"` 
    });
    res.status(201).json({
      message: "Task created successfully",
      task
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error"
    });
  }
};
const getProjectTasks = async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        message: "Project not found"
      });
    }

    const workspace = await Workspace.findById(project.workspace);

    const isMember = workspace.members.some(
      (member) =>
        member.user.toString() === req.user.toString()
    );

    if (!isMember) {
      return res.status(403).json({
        message: "You are not a member of this workspace"
      });
    }

    const tasks = await Task.find({
  project: projectId
})
  .populate("createdBy", "name email")
  .populate("assignedTo", "name email")
  .sort({ status: 1, order: 1 });

    res.status(200).json({
      tasks
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error"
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
        message: "Task not found"
      });
    }

    const workspace = await Workspace.findById(
      task.project.workspace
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

    res.status(200).json({
      task
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error"
    });
  }
};
const updateTask = async (req, res) => {
  try {
    const { taskId } = req.params;

    const {
      title,
      description,
      assignedTo,
      status,
      priority,
      dueDate
    } = req.body;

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

    // Validate assigned user
    // Validate assigned user
if (assignedTo !== undefined) {
  if (assignedTo === null || assignedTo === "") {
    task.assignedTo = null;
  } else {
    const assignedUser = await User.findById(assignedTo);

    if (!assignedUser) {
      return res.status(404).json({
        message: "Assigned user not found"
      });
    }

    const isWorkspaceMember = workspace.members.some(
      (member) =>
        member.user.toString() === assignedTo.toString()
    );

    if (!isWorkspaceMember) {
      return res.status(400).json({
        message: "Assigned user is not a workspace member"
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
  const validStatuses = [
    "todo",
    "in-progress",
    "review",
    "done"
  ];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({
      message: "Invalid task status"
    });
  }

  task.status = status;
}
    if (priority !== undefined) {
  const validPriorities = [
    "low",
    "medium",
    "high"
  ];

  if (!validPriorities.includes(priority)) {
    return res.status(400).json({
      message: "Invalid task priority"
    });
  }

  task.priority = priority;
}

    if (dueDate !== undefined) {
      task.dueDate = dueDate;
    }

    await task.save();
    await task.populate("assignedTo", "name email");
    const io = getIO();

    io.to(`workspace:${project.workspace.toString()}`).emit(
    "taskUpdated",
     task
    );
    res.status(200).json({
      message: "Task updated successfully",
      task
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error"
    });
  }
};
const deleteTask = async (req, res) => {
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

    const member = workspace.members.find(
      (member) =>
        member.user.toString() === req.user.toString()
    );

    if (!member) {
      return res.status(403).json({
        message: "You are not a member of this workspace"
      });
    }

    // Only owner/admin can delete
    if (!["owner", "admin"].includes(member.role)) {
      return res.status(403).json({
        message: "You do not have permission to delete this task"
      });
    }

    await Task.findByIdAndDelete(taskId);

    res.status(200).json({
      message: "Task deleted successfully"
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error"
    });
  }
};
const updateTaskPosition = async (req, res) => {
try {
const { taskId } = req.params;
const { status, order } = req.body;


const task = await Task.findById(taskId);

if (!task) {
  return res.status(404).json({
    message: "Task not found"
  });
}

const oldStatus = task.status;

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

if (status !== undefined) {
  const validStatuses = [
    "todo",
    "in-progress",
    "review",
    "done"
  ];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({
      message: "Invalid task status"
    });
  }

  task.status = status;
}

if (order !== undefined) {
  task.order = order;
}

await task.save();

if (status && oldStatus !== status) {
  await logActivity({
    task: task._id,
    user: req.user,
    action: "status_changed",
    details: `Changed status from "${oldStatus}" to "${status}"`
  });
}

const io = getIO();

io.to(`workspace:${project.workspace}`).emit(
  "taskUpdated",
  {
    taskId: task._id,
    status: task.status,
    order: task.order
  }
);

res.status(200).json({
  message: "Task position updated",
  task
});


} catch (error) {
console.error(error);


res.status(500).json({
  message: "Server error"
});


}
};

module.exports = {
  createTask,
  getProjectTasks,
  getTask,
  updateTask,
  deleteTask,
  updateTaskPosition
};