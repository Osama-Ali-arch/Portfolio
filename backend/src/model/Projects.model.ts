import { Document, Model, Schema, model } from "mongoose";

export interface IProject extends Document {
  title: string;
  description: string;
  thumbnail: string;
  technologies: string[];
  githubUrl?: string;
  liveUrl?: string;
  featured: boolean;
  images: string[];
}

const projectSchema = new Schema<IProject>(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    thumbnail: {
      type: String,
      required: true,
    },
    technologies: [
      {
        type: String,
      },
    ],
    githubUrl: String,
    liveUrl: String,
    featured: {
      type: Boolean,
      default: false,
    },
    images: [String],
  },
  {
    timestamps: true,
  }
);

export const Project: Model<IProject> = model<IProject>(
  "Project",
  projectSchema
);