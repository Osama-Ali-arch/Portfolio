import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import * as socialController from "../controllers/social.controller.js";

const router = Router();

router.get("/", asyncHandler(socialController.getSocial));
router.post("/", authMiddleware, asyncHandler(socialController.createSocial));
router.put("/:id", authMiddleware, asyncHandler(socialController.updateSocial));
router.delete("/:id", authMiddleware, asyncHandler(socialController.deleteSocial));

export default router;
