import type { Request, Response } from "express";
import { ApiError } from "../utils/ApiError.js";

export const uploadFile = async (req: Request, res: Response): Promise<void> => {
  if (!req.file) {
    throw new ApiError(400, "No file uploaded");
  }
  res.json({
    success: true,
    url: `/uploads/${req.file.filename}`,
    filename: req.file.filename,
  });
};

export const uploadFiles = async (req: Request, res: Response): Promise<void> => {
  const files = req.files as Express.Multer.File[] | undefined;
  if (!files?.length) {
    throw new ApiError(400, "No files uploaded");
  }
  res.json({
    success: true,
    urls: files.map((f) => `/uploads/${f.filename}`),
  });
};
