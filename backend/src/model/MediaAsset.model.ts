import { Document, Model, Schema, model } from "mongoose";

export interface IMediaAsset extends Document {
  hash: string;
  publicId: string;
  url: string;
  resourceType: "image" | "raw" | "video" | "auto";
  bytes: number;
}

const mediaAssetSchema = new Schema<IMediaAsset>(
  {
    hash: { type: String, required: true, unique: true, index: true },
    publicId: { type: String, required: true, unique: true },
    url: { type: String, required: true, unique: true },
    resourceType: {
      type: String,
      enum: ["image", "raw", "video", "auto"],
      default: "image",
    },
    bytes: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const MediaAsset: Model<IMediaAsset> = model<IMediaAsset>("MediaAsset", mediaAssetSchema);
