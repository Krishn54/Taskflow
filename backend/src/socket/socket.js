const { Server } = require("socket.io");

let io;

const initializeSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: "*"
    }
  });

  io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("joinUser", (userId) => {
    socket.join(`user:${userId}`);

    console.log(
      `${socket.id} joined user:${userId}`
    );
  });

  socket.on("joinWorkspace", (workspaceId) => {
    socket.join(`workspace:${workspaceId}`);

    console.log(
      `${socket.id} joined workspace:${workspaceId}`
    );
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error(
      "Socket.IO has not been initialized"
    );
  }

  return io;
};

module.exports = {
  initializeSocket,
  getIO
};