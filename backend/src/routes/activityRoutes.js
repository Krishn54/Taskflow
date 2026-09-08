const express = require("express");

const protect = require("../middleware/authMiddleware");

const {
  getTaskActivities,
  getMyActivities
} = require("../controllers/activityController");

const router = express.Router();

router.get("/", protect, getMyActivities);

router.get(
  "/task/:taskId",
  protect,
  getTaskActivities
);

module.exports = router;