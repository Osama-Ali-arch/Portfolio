import { createHash } from "node:crypto";
import { Types } from "mongoose";
import { cvSkills } from "./cv.js";
import { SiteSettings } from "../model/SiteSettings.model.js";
import { Skill } from "../model/Skills.model.js";

const importId = "cv-skills-imported";
const skillKey = (name: string) => name.trim().toLowerCase();

export async function initializeCvSkills() {
  if (await SiteSettings.exists({ _id: importId })) return;

  const existing = await Skill.find().select("name -_id").lean();
  const names = new Set(existing.map(({ name }) => skillKey(name)));
  const missing = cvSkills.flatMap(({ category, names }) => names.map((name) => ({ name, category })))
    .filter(({ name }) => !names.has(skillKey(name)));

  if (missing.length) {
    await Skill.bulkWrite(missing.map((skill) => {
      // A stable ID lets two starting servers upsert the same missing skill safely.
      const hash = createHash("sha256").update(`cv-skill:${skillKey(skill.name)}`).digest("hex");
      const _id = new Types.ObjectId(hash.slice(0, 24));
      return { updateOne: { filter: { _id }, update: { $setOnInsert: skill }, upsert: true } };
    }));
  }

  await SiteSettings.updateOne({ _id: importId }, { $setOnInsert: { _id: importId } }, { upsert: true });
}
