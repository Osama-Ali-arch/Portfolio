import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import * as skillsController from "../controllers/skills.controller.js";

const router = Router();

router.get("/", asyncHandler(skillsController.getSkills));
router.post("/", authMiddleware, asyncHandler(skillsController.createSkill));
router.put("/:id", authMiddleware, asyncHandler(skillsController.updateSkill));
router.delete("/:id", authMiddleware, asyncHandler(skillsController.deleteSkill));

export default router;
