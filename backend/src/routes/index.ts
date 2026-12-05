import { Router } from "express";
import authRoutes from "./auth.routes.js";
import profileRoutes from "./profile.routes.js";
import projectsRoutes from "./projects.routes.js";
import skillsRoutes from "./skills.routes.js";
import servicesRoutes from "./services.routes.js";
import socialRoutes from "./social.routes.js";
import uploadRoutes from "./upload.routes.js";
import siteSettingsRoutes from "./siteSettings.routes.js";
import searchConsoleRoutes from "./searchConsole.routes.js";
import analyticsRoutes from "./analytics.routes.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import * as portfolioController from "../controllers/portfolio.controller.js";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ success: true, message: "API is running" });
});

router.get("/portfolio", asyncHandler(portfolioController.getPortfolio));
router.use("/auth", authRoutes);
router.use("/profile", profileRoutes);
router.use("/projects", projectsRoutes);
router.use("/skills", skillsRoutes);
router.use("/services", servicesRoutes);
router.use("/social", socialRoutes);
router.use("/upload", uploadRoutes);
router.use("/analytics", analyticsRoutes);
router.use("/search-console", searchConsoleRoutes);
router.use("/site-settings", siteSettingsRoutes);

export default router;
