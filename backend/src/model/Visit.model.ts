import { Document, Model, Schema, model } from "mongoose";

export type DeviceType = "mobile" | "tablet" | "desktop";

export interface IVisitClick {
  type: string;
  label: string;
  url?: string;
  at: Date;
}

export interface IVisit extends Document {
  sessionId: string;
  startedAt: Date;
  endedAt?: Date;
  durationSeconds: number;
  device: DeviceType;
  deviceModel?: string;
  browser: string;
  os: string;
  screenSize: string;
  userAgent: string;
  ip: string;
  ipAddress?: string;
  country?: string;
  city?: string;
  region?: string;
  referrer?: string;
  referrerDomain: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  customRef?: string;
  landingUrl: string;
  pageViews: number;
  clicks: IVisitClick[];
}

const visitClickSchema = new Schema<IVisitClick>(
  {
    type: { type: String, required: true },
    label: { type: String, required: true },
    url: String,
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const visitSchema = new Schema<IVisit>(
  {
    sessionId: { type: String, required: true, unique: true, index: true },
    startedAt: { type: Date, default: Date.now, index: true },
    endedAt: Date,
    durationSeconds: { type: Number, default: 0 },
    device: { type: String, enum: ["mobile", "tablet", "desktop"], required: true },
    deviceModel: String,
    browser: { type: String, required: true },
    os: { type: String, required: true },
    screenSize: { type: String, required: true },
    userAgent: { type: String, required: true },
    ip: { type: String, required: true },
    ipAddress: { type: String, select: false },
    country: String,
    city: String,
    region: String,
    referrer: String,
    referrerDomain: { type: String, default: "direct", index: true },
    utmSource: String,
    utmMedium: String,
    utmCampaign: String,
    customRef: String,
    landingUrl: { type: String, required: true },
    pageViews: { type: Number, default: 1 },
    clicks: { type: [visitClickSchema], default: [] },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_document, visit) => {
        delete visit.ipAddress;
        return visit;
      },
    },
  },
);

visitSchema.index({ country: 1 });
visitSchema.index({ startedAt: -1 });

export const Visit: Model<IVisit> = model<IVisit>("Visit", visitSchema);
