
const { Worker } = require("bullmq");
const IORedis = require("ioredis");
const createNotification = require("../utils/notificationHelper");
const { getIO } = require("../socket/socket");

const connection = new IORedis(
  process.env.REDIS_URL || "redis://127.0.0.1:6379",
  {
    maxRetriesPerRequest: null,
  }
);

const notificationWorker = new Worker(
  "notifications",
  async (job) => {
    console.log("Processing notification:", job.id);

    const notification = await createNotification({
      ...job.data,
      jobId: job.id,
    });

    if (!notification) {
      throw new Error("Notification creation failed");
    }

    try {
      const io = getIO();

      io.to(`user:${notification.recipient}`).emit(
        "notificationCreated",
        notification
      );
    } catch (error) {
      console.error(
        "Socket notification emission failed:",
        error.message
      );
    }

    return notification;
  },
  {
    connection,
    concurrency: 5,
  }
);

notificationWorker.on("completed", (job) => {
  console.log(`Notification job ${job.id} completed`);
});

notificationWorker.on("failed", (job, err) => {
  console.error(`Notification job ${job?.id} failed:`, err.message);
});

module.exports = notificationWorker;
