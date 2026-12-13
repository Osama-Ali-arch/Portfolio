import { v2 as cloudinary } from "cloudinary";
import { env } from "./env.js";

cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
  secure: true,
});

export { cloudinary };

export function uploadBufferToCloudinary(
  buffer: Buffer,
  options: { folder?: string; resource_type?: "image" | "raw" | "auto" | "video" } = {}
): Promise<{ url: string; public_id: string; bytes: number; resource_type: string }> {
  const { folder = "portfolio", resource_type = "auto" } = options;

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type },
      (error, result) => {
        if (error || !result?.secure_url || !result.public_id) {
          reject(error ?? new Error("Cloudinary upload failed"));
          return;
        }
        resolve({
          url: result.secure_url,
          public_id: result.public_id,
          bytes: result.bytes ?? buffer.length,
          resource_type: result.resource_type ?? "image",
        });
      }
    );
    stream.end(buffer);
  });
}
