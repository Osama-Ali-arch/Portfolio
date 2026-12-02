import type { Request, Response } from "express";
import { Service } from "../model/Service.model.js";
import { ApiError } from "../utils/ApiError.js";
import { serviceSchema } from "../validators/schemas.js";

export const getServices = async (_req: Request, res: Response): Promise<void> => {
  const items = await Service.find().sort({ order: 1, createdAt: 1 });
  res.json({ success: true, data: items });
};

export const createService = async (req: Request, res: Response): Promise<void> => {
  const data = serviceSchema.parse(req.body);
  const item = await Service.create(data);
  res.status(201).json({ success: true, data: item });
};

export const updateService = async (req: Request, res: Response): Promise<void> => {
  const data = serviceSchema.parse(req.body);
  const item = await Service.findByIdAndUpdate(req.params.id, data, {
    new: true,
    runValidators: true,
  });
  if (!item) throw new ApiError(404, "Service not found");
  res.json({ success: true, data: item });
};

export const deleteService = async (req: Request, res: Response): Promise<void> => {
  const item = await Service.findByIdAndDelete(req.params.id);
  if (!item) throw new ApiError(404, "Service not found");
  res.json({ success: true, message: "Service deleted" });
};
