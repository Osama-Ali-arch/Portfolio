import { Router } from "express";
import rateLimit from "express-rate-limit";
import { asyncHandler } from "../utils/asyncHandler.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import * as analyticsController from "../controllers/analytics.controller.js";

const router = Router();

const analyticsLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  message: { success: false, message: "Too many analytics requests" },
});

router.post("/session", analyticsLimiter, asyncHandler(analyticsController.createSession));
router.post("/events", analyticsLimiter, asyncHandler(analyticsController.addEvents));
router.patch(
  "/session/:sessionId",
  analyticsLimiter,
  asyncHandler(analyticsController.updateSession)
);

router.get("/summary", authMiddleware, asyncHandler(analyticsController.getSummary));
router.get("/visits", authMiddleware, asyncHandler(analyticsController.getVisits));
router.get("/referrals", authMiddleware, asyncHandler(analyticsController.getReferrals));

export default router;
