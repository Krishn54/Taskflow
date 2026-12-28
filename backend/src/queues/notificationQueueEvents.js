const { QueueEvents } = require("bullmq");
const IORedis = require("ioredis");

const connection = new IORedis(
  process.env.REDIS_URL || "redis://127.0.0.1:6379",
  {
    maxRetriesPerRequest: null,
  },
);

const notificationQueueEvents = new QueueEvents("notifications", {
  connection,
});

notificationQueueEvents.on("waiting", ({ jobId }) => {
  console.log(`Notification job ${jobId} is waiting`);
});

notificationQueueEvents.on("active", ({ jobId }) => {
  console.log(`Notification job ${jobId} is active`);
});

notificationQueueEvents.on("completed", ({ jobId }) => {
  console.log(`Notification job ${jobId} completed`);
});

notificationQueueEvents.on("failed", ({ jobId, failedReason }) => {
  console.error(`Notification job ${jobId} failed: ${failedReason}`);
});

module.exports = notificationQueueEvents;
