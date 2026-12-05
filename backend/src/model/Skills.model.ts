import { Document, Model, Schema, model } from "mongoose";

export interface ISkill extends Document {
  name: string;
  level?: number | null;
  category: string;
  icon?: string;
}

const skillSchema = new Schema<ISkill>(
  {
    name: {
      type: String,
      required: true,
    },
    level: {
      type: Number,
      min: 0,
      max: 100,
    },
    category: {
      type: String,
      required: true,
    },
    icon: String,
  },
  {
    timestamps: true,
  }
);

export const Skill: Model<ISkill> = model<ISkill>(
  "Skill",
  skillSchema
);