import { Document, Model, Schema, model } from "mongoose";
import { getProfileHero } from "../content/cv.js";

export interface IProfile extends Document {
  name: string;
  heroEyebrow?: string;
  designation: string;
  bio: string;
  profileImage: string;
  heroPortrait?: string;
  aboutPortrait?: string;
  email: string;
  phone?: string;
  location?: string;
  resumeUrl?: string;
}

const profileSchema = new Schema<IProfile>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    heroEyebrow: { type: String, trim: true },
    designation: {
      type: String,
      required: true,
      trim: true,
    },
    bio: {
      type: String,
      required: true,
    },
    profileImage: {
      type: String,
      default: "",
    },
    heroPortrait: String,
    aboutPortrait: String,
    email: {
      type: String,
      required: true,
      lowercase: true,
    },
    phone: String,
    location: String,
    resumeUrl: String,
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_document, profile) => Object.assign(profile, getProfileHero(profile)),
    },
  }
);

export const Profile: Model<IProfile> = model<IProfile>(
  "Profile",
  profileSchema
);
