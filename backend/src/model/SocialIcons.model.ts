import { Document, Model, Schema, model } from "mongoose";

export interface ISocialIcon extends Document {
  platform: string;
  url: string;
  icon?: string;
}

const socialIconSchema = new Schema<ISocialIcon>(
  {
    platform: {
      type: String,
      required: true,
    },
    url: {
      type: String,
      required: true,
    },
    icon: String,
  },
  {
    timestamps: true,
  }
);

export const SocialIcon: Model<ISocialIcon> = model<ISocialIcon>(
  "SocialIcon",
  socialIconSchema
);