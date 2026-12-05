import { Router } from "express";
import { z } from "zod";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { defaultJourney } from "../content/journey.js";
import { SiteSettings } from "../model/SiteSettings.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const text = (length: number) => z.string().trim().min(1).max(length);
const settingsSchema = z.strictObject({
  palette: z.enum(["burgundy", "maroon", "plum", "slate"]).optional(),
  journey: z.object({
    heading: text(100),
    intro: text(1000),
    chapters: z.array(z.object({
      date: text(100),
      title: text(150),
      body: z.array(text(3000)).min(1).max(10),
    })).min(1).max(30),
  }).optional(),
}).refine((settings) => settings.palette !== undefined || settings.journey !== undefined);

function withDefaults(data: { palette?: string | null; journey?: unknown } | null) {
  return { palette: data?.palette ?? "burgundy", journey: data?.journey ?? defaultJourney };
}

const router = Router();
router.get("/", authMiddleware, asyncHandler(async (_req, res) => {
  const data = await SiteSettings.findById("portfolio").select("palette journey -_id").lean();
  res.json({ success: true, data: withDefaults(data) });
}));
router.patch("/", authMiddleware, asyncHandler(async (req, res) => {
  const changes = settingsSchema.parse(req.body);
  const data = await SiteSettings.findByIdAndUpdate("portfolio", { $set: changes }, {
    upsert: true,
    returnDocument: "after",
    runValidators: true,
  }).select("palette journey -_id").lean();
  res.json({ success: true, data: withDefaults(data) });
}));

export default router;
