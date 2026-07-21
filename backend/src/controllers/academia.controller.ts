import type { Request, Response } from "express";
import { Academia } from "../model/Academia.model.js";
import { ApiError } from "../utils/ApiError.js";
import { academiaSchema } from "../validators/schemas.js";

export const getAcademia = async (_req: Request, res: Response): Promise<void> => {
  const items = await Academia.find().sort({ startYear: -1 });
  res.json({ success: true, data: items });
};

export const createAcademia = async (req: Request, res: Response): Promise<void> => {
  const data = academiaSchema.parse(req.body);
  const item = await Academia.create(data);
  res.status(201).json({ success: true, data: item });
};

export const updateAcademia = async (req: Request, res: Response): Promise<void> => {
  const data = academiaSchema.parse(req.body);
  const item = await Academia.findByIdAndUpdate(req.params.id, data, {
    new: true,
    runValidators: true,
  });
  if (!item) throw new ApiError(404, "Academia entry not found");
  res.json({ success: true, data: item });
};

export const deleteAcademia = async (req: Request, res: Response): Promise<void> => {
  const item = await Academia.findByIdAndDelete(req.params.id);
  if (!item) throw new ApiError(404, "Academia entry not found");
  res.json({ success: true, message: "Academia entry deleted" });
};
