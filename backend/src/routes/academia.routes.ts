import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import * as academiaController from "../controllers/academia.controller.js";

const router = Router();

router.get("/", asyncHandler(academiaController.getAcademia));
router.post("/", authMiddleware, asyncHandler(academiaController.createAcademia));
router.put("/:id", authMiddleware, asyncHandler(academiaController.updateAcademia));
router.delete("/:id", authMiddleware, asyncHandler(academiaController.deleteAcademia));

export default router;
