const mongoose = require("mongoose");

const connectTestDB = async () => {
  try {
    await mongoose.connect(process.env.TEST_MONGODB_URI);
    console.log("Test MongoDB connected");
  } catch (error) {
    console.error("Test MongoDB connection failed:", error.message);
    throw error;
  }
};

module.exports = connectTestDB;
