import { Router } from "express";
import { z } from "zod";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { defaultJourney } from "../content/journey.js";
import { SiteSettings, publicSettingsFields } from "../model/SiteSettings.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadedImageSchema } from "../validators/schemas.js";
import { releaseUrlsIfUnused, removedMediaUrls } from "../utils/media.js";

const text = (length: number) => z.string().trim().min(1).max(length);
const settingsSchema = z.strictObject({
  palette: z.enum(["burgundy", "maroon", "plum", "slate"]).optional(),
  darkLogo: uploadedImageSchema.optional(),
  lightLogo: uploadedImageSchema.optional(),
  heroArtwork: uploadedImageSchema.optional(),
  journey: z.object({
    heading: text(100),
    intro: text(1000),
    chapters: z.array(z.object({
      date: text(100),
      title: text(150),
      body: z.array(text(3000)).min(1).max(10),
    })).min(1).max(30),
  }).optional(),
}).refine((settings) => Object.values(settings).some((value) => value !== undefined));

function withDefaults(data: { palette?: string | null; journey?: unknown; darkLogo?: string | null; lightLogo?: string | null; heroArtwork?: string | null } | null) {
  return {
    palette: data?.palette ?? "burgundy",
    journey: data?.journey ?? defaultJourney,
    darkLogo: data?.darkLogo ?? "",
    lightLogo: data?.lightLogo ?? "",
    heroArtwork: data?.heroArtwork ?? "",
  };
}

const router = Router();
router.get("/", authMiddleware, asyncHandler(async (_req, res) => {
  const data = await SiteSettings.findById("portfolio").select(publicSettingsFields).lean();
  res.json({ success: true, data: withDefaults(data) });
}));
router.patch("/", authMiddleware, asyncHandler(async (req, res) => {
  const changes = settingsSchema.parse(req.body);
  const existing = await SiteSettings.findById("portfolio").select(publicSettingsFields).lean();
  const before = [
    existing?.darkLogo ?? "",
    existing?.lightLogo ?? "",
    existing?.heroArtwork ?? "",
  ];
  const after = [
    changes.darkLogo ?? existing?.darkLogo ?? "",
    changes.lightLogo ?? existing?.lightLogo ?? "",
    changes.heroArtwork ?? existing?.heroArtwork ?? "",
  ];
  const removed = removedMediaUrls(before, after);

  const data = await SiteSettings.findByIdAndUpdate("portfolio", { $set: changes }, {
    upsert: true,
    returnDocument: "after",
    runValidators: true,
  }).select(publicSettingsFields).lean();

  await releaseUrlsIfUnused(removed);
  res.json({ success: true, data: withDefaults(data) });
}));

export default router;
