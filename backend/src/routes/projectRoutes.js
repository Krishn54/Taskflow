const express = require("express");

const protect = require("../middleware/authMiddleware");

const {
  createProject,
  getWorkspaceProjects,
  getMyProjects,
  getProject,
  updateProject,
  deleteProject
} = require("../controllers/projectController");

const router = express.Router();

router.post(
  "/workspace/:workspaceId",
  protect,
  createProject
);

router.get(
  "/workspace/:workspaceId",
  protect,
  getWorkspaceProjects
);
router.get("/my",protect,getMyProjects);
router.get(
  "/:projectId",
  protect,
  getProject
);


router.patch(
  "/:projectId",
  protect,
  updateProject
);

router.delete(
  "/:projectId",
  protect,
  deleteProject
);

module.exports = router;