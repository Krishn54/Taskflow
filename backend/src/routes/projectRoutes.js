const express = require("express");

const protect = require("../middleware/authMiddleware");
const validate = require("../middleware/validateMiddleware");
const { createProjectSchema } = require("../validators/projectValidator");
const { updateProjectSchema } = require("../validators/projectValidator");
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
  validate(createProjectSchema),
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
  validate(updateProjectSchema),
  updateProject
);

router.delete(
  "/:projectId",
  protect,
  deleteProject
);

module.exports = router;