import type { Request, Response } from "express";
import { Profile } from "../model/Profile.model.js";
import { ApiError } from "../utils/ApiError.js";
import { profileSchema } from "../validators/schemas.js";

export const getProfile = async (_req: Request, res: Response): Promise<void> => {
  const profile = await Profile.findOne();
  if (!profile) {
    throw new ApiError(404, "Profile not found");
  }
  res.json({ success: true, data: profile });
};

export const upsertProfile = async (req: Request, res: Response): Promise<void> => {
  const data = profileSchema.parse(req.body);
  const profile = await Profile.findOneAndUpdate({}, data, {
    new: true,
    upsert: true,
    runValidators: true,
  });
  res.json({ success: true, data: profile });
};
