const User = require("../models/User");
const Workspace = require("../models/Workspace");

const createWorkspace = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Workspace name is required",
      });
    }

    const workspace = await Workspace.create({
      name: name.trim(),

      owner: req.user,

      members: [
        {
          user: req.user,
          role: "owner",
        },
      ],
    });

    res.status(201).json({
      message: "Workspace created successfully",
      workspace,
    });
  } catch (error) {
    console.error("Create workspace error:", error);

    res.status(500).json({
      message: error.message,
    });
  }
};

const addMember = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const role = req.body.role?.trim().toLowerCase();
    const { workspaceId } = req.params;

    if (!email) {
      return res.status(400).json({
        message: "Email is required",
      });
    }

    const workspace = await Workspace.findById(workspaceId);

    if (!workspace) {
      return res.status(404).json({
        message: "Workspace not found",
      });
    }

    const currentMember = workspace.members.find(
      (member) => member.user.toString() === req.user.toString(),
    );

    if (!currentMember || !["owner", "admin"].includes(currentMember.role)) {
      return res.status(403).json({
        message: "You do not have permission to add members",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const alreadyMember = workspace.members.some(
      (member) => member.user.toString() === user._id.toString(),
    );

    if (alreadyMember) {
      return res.status(409).json({
        message: "User is already a member",
      });
    }

    const memberRole = role || "member";

    if (!["admin", "member"].includes(memberRole)) {
      return res.status(400).json({
        message: "Invalid role. Use admin or member",
      });
    }

    if (memberRole === "admin" && currentMember.role !== "owner") {
      return res.status(403).json({
        message: "Only the owner can add an admin",
      });
    }

    workspace.members.push({
      user: user._id,
      role: memberRole,
    });

    await workspace.save();

    await workspace.populate("members.user", "name email");

    res.status(200).json({
      message: "Member added successfully",
      workspace,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

const removeMember = async (req, res) => {
  try {
    const { workspaceId, memberId } = req.params;

    const workspace = await Workspace.findById(workspaceId);

    if (!workspace) {
      return res.status(404).json({
        message: "Workspace not found",
      });
    }

    const currentMember = workspace.members.find(
      (member) => member.user.toString() === req.user.toString(),
    );

    if (!currentMember || !["owner", "admin"].includes(currentMember.role)) {
      return res.status(403).json({
        message: "You do not have permission to remove members",
      });
    }

    const targetMember = workspace.members.find(
      (member) => member.user.toString() === memberId,
    );

    if (!targetMember) {
      return res.status(404).json({
        message: "Member not found in this workspace",
      });
    }

    if (targetMember.role === "owner") {
      return res.status(403).json({
        message: "The workspace owner cannot be removed",
      });
    }

    if (memberId === req.user.toString()) {
      return res.status(403).json({
        message: "You cannot remove yourself",
      });
    }

    if (currentMember.role === "admin" && targetMember.role === "admin") {
      return res.status(403).json({
        message: "Admins cannot remove other admins",
      });
    }

    workspace.members = workspace.members.filter(
      (member) => member.user.toString() !== memberId,
    );

    await workspace.save();

    await workspace.populate("members.user", "name email");

    return res.status(200).json({
      message: "Member removed successfully",
      workspace,
    });
  } catch (error) {
    console.error("Remove member error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};

const getMyWorkspaces = async (req, res) => {
  try {
    const workspaces = await Workspace.find({
      "members.user": req.user,
    }).populate("members.user", "name email");

    res.status(200).json({
      workspaces,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

const getWorkspace = async (req, res) => {
  try {
    const { workspaceId } = req.params;

    const workspace = await Workspace.findById(workspaceId).populate(
      "members.user",
      "name email",
    );

    if (!workspace) {
      return res.status(404).json({
        message: "Workspace not found",
      });
    }

    const isMember = workspace.members.some(
      (member) => member.user._id.toString() === req.user.toString(),
    );

    if (!isMember) {
      return res.status(403).json({
        message: "You do not have access to this workspace",
      });
    }

    res.status(200).json({
      workspace,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

module.exports = {
  createWorkspace,
  addMember,
  removeMember,
  getMyWorkspaces,
  getWorkspace,
};
