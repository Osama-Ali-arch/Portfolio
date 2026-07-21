import type { Request, Response } from "express";
import { SocialIcon } from "../model/SocialIcons.model.js";
import { ApiError } from "../utils/ApiError.js";
import { socialSchema } from "../validators/schemas.js";

export const getSocial = async (_req: Request, res: Response): Promise<void> => {
  const items = await SocialIcon.find().sort({ createdAt: 1 });
  res.json({ success: true, data: items });
};

export const createSocial = async (req: Request, res: Response): Promise<void> => {
  const data = socialSchema.parse(req.body);
  const item = await SocialIcon.create(data);
  res.status(201).json({ success: true, data: item });
};

export const updateSocial = async (req: Request, res: Response): Promise<void> => {
  const data = socialSchema.parse(req.body);
  const item = await SocialIcon.findByIdAndUpdate(req.params.id, data, {
    new: true,
    runValidators: true,
  });
  if (!item) throw new ApiError(404, "Social link not found");
  res.json({ success: true, data: item });
};

export const deleteSocial = async (req: Request, res: Response): Promise<void> => {
  const item = await SocialIcon.findByIdAndDelete(req.params.id);
  if (!item) throw new ApiError(404, "Social link not found");
  res.json({ success: true, message: "Social link deleted" });
};
