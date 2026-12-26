const http = require("http");
const app = require("./app");

const connectDB = require("./config/db");
const { connectRedis } = require("./config/redis");

const { initializeSocket } = require("./socket/socket");
const { verifyEmailService } = require("./utils/emailService");
const notificationWorker = require("./workers/notificationWorker");
const notificationQueue = require("./queues/notificationQueue");
const notificationQueueEvents = require("./queues/notificationQueueEvents");

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

initializeSocket(server);

const startServer = async () => {
  await connectDB();
  await connectRedis();

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });

  verifyEmailService()
    .then(() => {
      console.log("Email service connected successfully");
    })
    .catch((error) => {
      console.error("Email service unavailable:", error.message);
    });
};

startServer().catch((error) => {
  console.error("Server startup failed:", error);
  process.exit(1);
});

let isShuttingDown = false;

const shutdown = async () => {
  if (isShuttingDown) return;
  isShuttingDown = true;

  console.log("Shutting down TaskFlow...");

  try {
    await new Promise((resolve, reject) => {
      server.close((error) => {
        if (error) reject(error);
        else resolve();
      });
    });

    await notificationWorker.close();
    await notificationQueueEvents.close();
    await notificationQueue.close();

    console.log("TaskFlow shutdown completed");
    process.exit(0);
  } catch (error) {
    console.error("Shutdown error:", error);
    process.exit(1);
  }
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
