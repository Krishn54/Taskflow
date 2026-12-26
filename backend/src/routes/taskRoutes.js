const express = require("express");

const protect = require("../middleware/authMiddleware");
const validate = require("../middleware/validateMiddleware");
const { createTaskSchema } = require("../validators/taskValidator");
const { updateTaskSchema } = require("../validators/taskValidator");
const {
  createTask,
  getProjectTasks,
  getTask,
  updateTask,
  deleteTask,
  updateTaskPosition
} = require("../controllers/taskController");

const router = express.Router();

router.post(
  "/project/:projectId",
  protect,
  validate(createTaskSchema),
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
  validate(updateTaskSchema),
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