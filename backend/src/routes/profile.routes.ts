import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import * as profileController from "../controllers/profile.controller.js";

const router = Router();

router.get("/", asyncHandler(profileController.getProfile));
router.put("/", authMiddleware, asyncHandler(profileController.upsertProfile));

export default router;
