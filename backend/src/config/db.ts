import mongoose from "mongoose";
import { env } from "./env.js";

export const connectDB = async (): Promise<void> => {
  await mongoose.connect(env.mongodb_uri);
  console.log("MongoDB connected");
};
