const Project = require("../models/Project");
const Workspace = require("../models/Workspace");
const Task = require("../models/Task");
const createProject = async (req, res) => {
  try {
    const name = req.body.name?.trim();
    const description = req.body.description?.trim();
    const { workspaceId } = req.params;

    if (!name) {
      return res.status(400).json({
        message: "Project name is required",
      });
    }

    // Find workspace
    const workspace = await Workspace.findById(workspaceId);

    if (!workspace) {
      return res.status(404).json({
        message: "Workspace not found",
      });
    }

    // Check membership
    // Check membership and role
    const member = workspace.members.find(
      (member) => member.user.toString() === req.user.toString(),
    );

    if (!member) {
      return res.status(403).json({
        message: "You are not a member of this workspace",
      });
    }

    // Only owner/admin can create projects
    if (!["owner", "admin"].includes(member.role)) {
      return res.status(403).json({
        message: "Only workspace owners and admins can create projects",
      });
    }

    // Create project
    const project = await Project.create({
      name,
      description,
      workspace: workspaceId,
      createdBy: req.user,
    });

    res.status(201).json({
      message: "Project created successfully",
      project,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};
const getWorkspaceProjects = async (req, res) => {
  try {
    const { workspaceId } = req.params;

    const workspace = await Workspace.findById(workspaceId);

    if (!workspace) {
      return res.status(404).json({
        message: "Workspace not found",
      });
    }

    const isMember = workspace.members.some(
      (member) => member.user.toString() === req.user.toString(),
    );

    if (!isMember) {
      return res.status(403).json({
        message: "You are not a member of this workspace",
      });
    }

    const projects = await Project.find({
      workspace: workspaceId,
    }).populate("createdBy", "name email");

    res.status(200).json({
      projects,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};
const getMyProjects = async (req, res) => {
  try {
    const workspaces = await Workspace.find({
      "members.user": req.user,
    });

    const workspaceIds = workspaces.map((workspace) => workspace._id);

    const projects = await Project.find({
      workspace: { $in: workspaceIds },
    })
      .populate("createdBy", "name email")
      .populate("workspace", "name");

    res.status(200).json({
      projects,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};
const getProject = async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findById(projectId)
      .populate("createdBy", "name email")
      .populate("workspace", "name");

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    const workspace = await Workspace.findById(project.workspace._id);

    const isMember = workspace.members.some(
      (member) => member.user.toString() === req.user.toString(),
    );

    if (!isMember) {
      return res.status(403).json({
        message: "You are not a member of this workspace",
      });
    }

    res.status(200).json({
      project,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};
const updateProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const name = req.body.name !== undefined ? req.body.name.trim() : undefined;

    const description =
      req.body.description !== undefined
        ? req.body.description.trim()
        : undefined;

    const project = await Project.findById(projectId);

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

    // Only owner/admin can update project
    if (!["owner", "admin"].includes(member.role)) {
      return res.status(403).json({
        message: "You do not have permission to update this project",
      });
    }

    if (name !== undefined) {
      if (!name) {
        return res.status(400).json({
          message: "Project name cannot be empty",
        });
      }

      project.name = name;
    }

    if (description !== undefined) {
      project.description = description;
    }

    await project.save();

    res.status(200).json({
      message: "Project updated successfully",
      project,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

const deleteProject = async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findById(projectId);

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
        message: "You do not have permission to delete this project",
      });
    }
    await Task.deleteMany({
      project: projectId,
    });

    await Project.findByIdAndDelete(projectId);
    await Project.findByIdAndDelete(projectId);

    res.status(200).json({
      message: "Project deleted successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};
module.exports = {
  createProject,
  getWorkspaceProjects,
  getProject,
  getMyProjects,
  updateProject,
  deleteProject,
};
