import { Document, Model, Schema, model } from "mongoose";

export interface IAcademia extends Document {
  instituteName: string;
  degree: string;
  fieldOfStudy: string;
  startYear: number;
  endYear?: number;
  grade?: string;
  description?: string;
}

const academiaSchema = new Schema<IAcademia>(
  {
    instituteName: {
      type: String,
      required: true,
    },
    degree: {
      type: String,
      required: true,
    },
    fieldOfStudy: {
      type: String,
      required: true,
    },
    startYear: {
      type: Number,
      required: true,
    },
    endYear: Number,
    grade: String,
    description: String,
  },
  {
    timestamps: true,
  }
);

export const Academia: Model<IAcademia> = model<IAcademia>(
  "Academia",
  academiaSchema
);