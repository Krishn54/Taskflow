const express = require("express");

const protect = require("../middleware/authMiddleware");

const {
  addComment,
  getTaskComments
} = require("../controllers/commentController");

const router = express.Router();

router.post(
  "/task/:taskId",
  protect,
  addComment
);

router.get(
  "/task/:taskId",
  protect,
  getTaskComments
);

module.exports = router;