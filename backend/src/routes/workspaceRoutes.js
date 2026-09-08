const express = require("express");

const protect = require("../middleware/authMiddleware");

const {
  createWorkspace,
  addMember,
  getMyWorkspaces,
    getWorkspace
} = require("../controllers/workspaceController");

const router = express.Router();

router.post("/", protect, createWorkspace);

router.post(
  "/:workspaceId/members",
  protect,
  addMember
);
router.get("/my", protect, getMyWorkspaces);
router.get("/:workspaceId", protect, getWorkspace);
module.exports = router;