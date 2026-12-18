import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import * as authController from "../controllers/auth.controller.js";

const router = Router();

router.post("/login", asyncHandler(authController.login));
router.get("/me", authMiddleware, asyncHandler(authController.me));
router.get("/sessions", authMiddleware, asyncHandler(authController.getSessions));
router.post("/sessions/:id/logout", authMiddleware, asyncHandler(authController.logout));
router.post("/logout", authMiddleware, asyncHandler(authController.logout));

export default router;
