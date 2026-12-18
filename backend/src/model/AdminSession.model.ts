import { Schema, model } from "mongoose";

const adminSessionSchema = new Schema({
  sessionId: { type: String, required: true, unique: true },
  username: { type: String, required: true },
  loggedInAt: { type: Date, required: true },
  lastSeenAt: { type: Date, required: true },
  expiresAt: { type: Date, required: true },
  loggedOutAt: Date,
  device: { type: String, enum: ["mobile", "tablet", "desktop"], required: true },
  deviceModel: String,
  browser: String,
  os: String,
  ipAddress: { type: String, select: false },
  city: String,
  region: String,
  country: String,
});

adminSessionSchema.index({ username: 1, loggedInAt: -1, _id: -1 });

export const AdminSession = model("AdminSession", adminSessionSchema);
