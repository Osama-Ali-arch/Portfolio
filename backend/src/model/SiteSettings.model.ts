import { Schema, model } from "mongoose";

export const publicSettingsFields = "palette journey darkLogo lightLogo heroArtwork -_id";

const chapterSchema = new Schema({
  date: { type: String, required: true },
  title: { type: String, required: true },
  body: { type: [String], required: true },
}, { _id: false });

const schema = new Schema({
  _id: { type: String, required: true },
  palette: String,
  darkLogo: String,
  lightLogo: String,
  heroArtwork: String,
  journey: {
    heading: String,
    intro: String,
    chapters: { type: [chapterSchema], default: undefined },
  },
}, { timestamps: true });

export const SiteSettings = model("SiteSettings", schema);
