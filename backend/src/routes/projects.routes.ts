import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import * as projectsController from "../controllers/projects.controller.js";

const router = Router();

router.get("/", asyncHandler(projectsController.getProjects));
router.get("/:id", asyncHandler(projectsController.getProject));
router.post("/", authMiddleware, asyncHandler(projectsController.createProject));
router.put("/:id", authMiddleware, asyncHandler(projectsController.updateProject));
router.delete("/:id", authMiddleware, asyncHandler(projectsController.deleteProject));

export default router;
