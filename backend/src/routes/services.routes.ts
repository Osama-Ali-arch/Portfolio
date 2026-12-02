import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import * as servicesController from "../controllers/services.controller.js";

const router = Router();

router.get("/", asyncHandler(servicesController.getServices));
router.post("/", authMiddleware, asyncHandler(servicesController.createService));
router.put("/:id", authMiddleware, asyncHandler(servicesController.updateService));
router.delete("/:id", authMiddleware, asyncHandler(servicesController.deleteService));

export default router;
