
const { createClient } = require("redis");

const redisClient = createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379",
});

redisClient.on("error", (err) => {
  console.error("Redis error:", err);
});

const connectRedis = async () => {
  if (redisClient.isOpen) return;

  await redisClient.connect();
  console.log("Redis connected successfully");
};

const isRedisReady = () => {
  return redisClient.isReady;
};

module.exports = {
  redisClient,
  connectRedis,
  isRedisReady,
};
