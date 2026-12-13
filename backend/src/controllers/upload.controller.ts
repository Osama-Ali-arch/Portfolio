import type { Request, Response } from "express";
import { z } from "zod";
import { cloudinary, uploadBufferToCloudinary } from "../config/cloudinary.js";
import { MediaAsset } from "../model/MediaAsset.model.js";
import { ApiError } from "../utils/ApiError.js";
import { hashBuffer, releaseUrlIfUnused, resolveExistingUpload } from "../utils/media.js";

const deleteBodySchema = z.object({
  url: z.string().trim().url(),
});

function isDuplicateKeyError(error: unknown): boolean {
  return Boolean(
    error &&
      typeof error === "object" &&
      "code" in error &&
      (error as { code?: number }).code === 11000
  );
}

async function storeUpload(buffer: Buffer) {
  const hash = hashBuffer(buffer);
  const existing = await resolveExistingUpload(hash);

  if (existing.kind === "conflict") {
    throw new ApiError(409, "File already exists");
  }

  if (existing.kind === "reuse") {
    return { url: existing.url, filename: existing.filename, reused: true };
  }

  const uploaded = await uploadBufferToCloudinary(buffer);
  const resourceType =
    uploaded.resource_type === "raw" || uploaded.resource_type === "video"
      ? uploaded.resource_type
      : "image";

  try {
    await MediaAsset.create({
      hash,
      publicId: uploaded.public_id,
      url: uploaded.url,
      resourceType,
      bytes: uploaded.bytes,
    });
  } catch (error) {
    await cloudinary.uploader.destroy(uploaded.public_id, {
      resource_type: resourceType,
      invalidate: true,
    });
    if (isDuplicateKeyError(error)) {
      const again = await resolveExistingUpload(hash);
      if (again.kind === "reuse") {
        return { url: again.url, filename: again.filename, reused: true };
      }
      throw new ApiError(409, "File already exists");
    }
    throw error;
  }

  return { url: uploaded.url, filename: uploaded.public_id, reused: false };
}

export const uploadFile = async (req: Request, res: Response): Promise<void> => {
  if (!req.file?.buffer) {
    throw new ApiError(400, "No file uploaded");
  }

  try {
    const result = await storeUpload(req.file.buffer);
    res.json({ success: true, ...result });
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(502, "Image upload to Cloudinary failed");
  }
};

export const uploadFiles = async (req: Request, res: Response): Promise<void> => {
  const files = req.files as Express.Multer.File[] | undefined;
  if (!files?.length) {
    throw new ApiError(400, "No files uploaded");
  }

  try {
    const uploaded = [];
    for (const file of files) {
      if (!file.buffer) throw new ApiError(400, "Missing file buffer");
      uploaded.push(await storeUpload(file.buffer));
    }
    res.json({
      success: true,
      urls: uploaded.map((item) => item.url),
    });
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(502, "Image upload to Cloudinary failed");
  }
};

export const deleteUpload = async (req: Request, res: Response): Promise<void> => {
  const { url } = deleteBodySchema.parse(req.body);
  const deleted = await releaseUrlIfUnused(url);
  res.json({
    success: true,
    deleted,
    message: deleted
      ? "File removed from Cloudinary"
      : "File kept because it is still in use or is not a Cloudinary asset",
  });
};
