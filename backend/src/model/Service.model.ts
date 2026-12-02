import { Document, Model, Schema, model } from "mongoose";

export interface IService extends Document {
  title: string;
  description: string;
  icon?: string;
  order: number;
  featured: boolean;
}

const serviceSchema = new Schema<IService>(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    icon: String,
    order: {
      type: Number,
      default: 0,
    },
    featured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export const Service: Model<IService> = model<IService>("Service", serviceSchema);
