
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const Workspace = require("../models/Workspace");

let io;

const initializeSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL,
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  // Authenticate every socket connection.
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;

      if (!token) {
        return next(new Error("Authentication required"));
      }

      if (!process.env.JWT_SECRET) {
        return next(new Error("Server authentication is not configured"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      if (!decoded.userId) {
        return next(new Error("Invalid authentication token"));
      }

      socket.userId = decoded.userId;

      next();
    } catch (error) {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {
    console.log("Authenticated user connected:", socket.userId);

    // Automatically join personal notification room.
    socket.join(`user:${socket.userId}`);

    // Join an authorized workspace room.
    socket.on("joinWorkspace", async (workspaceId, callback) => {
      try {
        if (
          typeof workspaceId !== "string" ||
          !/^[0-9a-fA-F]{24}$/.test(workspaceId)
        ) {
          return callback?.({
            success: false,
            message: "Invalid workspace ID",
          });
        }

        const workspace = await Workspace.exists({
          _id: workspaceId,
          $or: [
            { owner: socket.userId },
            { "members.user": socket.userId },
          ],
        });

        if (!workspace) {
          return callback?.({
            success: false,
            message: "Workspace access denied",
          });
        }

        await socket.join(`workspace:${workspaceId}`);

        return callback?.({
          success: true,
          message: "Joined workspace successfully",
        });
      } catch (error) {
        console.error("Workspace socket error:", error);

        return callback?.({
          success: false,
          message: "Unable to join workspace",
        });
      }
    });

    // Leave a workspace room when switching projects.
    socket.on("leaveWorkspace", async (workspaceId, callback) => {
      try {
        if (
          typeof workspaceId !== "string" ||
          !/^[0-9a-fA-F]{24}$/.test(workspaceId)
        ) {
          return callback?.({
            success: false,
            message: "Invalid workspace ID",
          });
        }

        await socket.leave(`workspace:${workspaceId}`);

        return callback?.({
          success: true,
          message: "Left workspace successfully",
        });
      } catch (error) {
        console.error("Leave workspace error:", error);

        return callback?.({
          success: false,
          message: "Unable to leave workspace",
        });
      }
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.userId);
    });
  });

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error("Socket.IO has not been initialized");
  }

  return io;
};

module.exports = {
  initializeSocket,
  getIO,
};
