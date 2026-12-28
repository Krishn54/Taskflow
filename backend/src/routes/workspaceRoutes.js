const express = require("express");

const protect = require("../middleware/authMiddleware");
const validate = require("../middleware/validateMiddleware");
const { createWorkspaceSchema } = require("../validators/workspaceValidator");
const { addMemberSchema } = require("../validators/workspaceValidator");
const {
  createWorkspace,
  addMember,
  removeMember,
  getMyWorkspaces,
  getWorkspace,
} = require("../controllers/workspaceController");

const router = express.Router();

router.post("/", protect, validate(createWorkspaceSchema), createWorkspace);

router.post(
  "/:workspaceId/members",
  protect,
  validate(addMemberSchema),
  addMember,
);
router.get("/my", protect, getMyWorkspaces);
router.get("/:workspaceId", protect, getWorkspace);
router.delete("/:workspaceId/members/:memberId", protect, removeMember);
module.exports = router;
