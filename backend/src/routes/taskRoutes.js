const express = require("express");

const protect = require("../middleware/authMiddleware");

const {
  createTask,
  getProjectTasks,
  getTask,
  updateTask,
  deleteTask,updateTaskPosition
} = require("../controllers/taskController");

const router = express.Router();

router.post(
  "/project/:projectId",
  protect,
  createTask
);

router.get(
  "/project/:projectId",
  protect,
  getProjectTasks
);

router.get(
  "/:taskId",
  protect,
  getTask
);

router.patch(
  "/:taskId",
  protect,
  updateTask
);

router.delete(
  "/:taskId",
  protect,
  deleteTask
);

router.patch(
  "/:taskId/position",
  protect,
  updateTaskPosition
);

module.exports = router;