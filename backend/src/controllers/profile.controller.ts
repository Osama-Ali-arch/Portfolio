import type { Request, Response } from "express";
import { Profile } from "../model/Profile.model.js";
import { ApiError } from "../utils/ApiError.js";
import { profileSchema } from "../validators/schemas.js";
import { releaseUrlsIfUnused, removedMediaUrls } from "../utils/media.js";

function profileMedia(data: {
  profileImage?: string;
  heroPortrait?: string;
  aboutPortrait?: string;
}): string[] {
  return [data.profileImage ?? "", data.heroPortrait ?? "", data.aboutPortrait ?? ""].filter(Boolean);
}

export const getProfile = async (_req: Request, res: Response): Promise<void> => {
  const profile = await Profile.findOne();
  if (!profile) {
    throw new ApiError(404, "Profile not found");
  }
  res.json({ success: true, data: profile });
};

export const upsertProfile = async (req: Request, res: Response): Promise<void> => {
  const data = profileSchema.parse(req.body);
  const existing = await Profile.findOne();
  const removed = existing
    ? removedMediaUrls(profileMedia(existing), profileMedia(data))
    : [];

  const profile = await Profile.findOneAndUpdate({}, data, {
    new: true,
    upsert: true,
    runValidators: true,
  });

  await releaseUrlsIfUnused(removed);
  res.json({ success: true, data: profile });
};
