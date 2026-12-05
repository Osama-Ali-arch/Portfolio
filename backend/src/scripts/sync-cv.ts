import mongoose from "mongoose";
import { z } from "zod";
import { connectDB } from "../config/db.js";
import { cvProfile, cvProjects, cvSkills } from "../content/cv.js";
import { Profile } from "../model/Profile.model.js";
import { Project } from "../model/Projects.model.js";
import { Skill } from "../model/Skills.model.js";
import { SocialIcon } from "../model/SocialIcons.model.js";

const templateProjects = ["Neon Portfolio", "E-Commerce Platform", "Task Manager App"];
const templatePhoto = "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop";

async function syncCv() {
  await connectDB();
  try {
    const profile = await Profile.findOne();
    const isTemplateProfile = profile?.email === "osama@example.com";
    const email = z.email().parse(process.env.CV_CONTACT_EMAIL?.trim() || (isTemplateProfile ? undefined : profile?.email));
    const contact = {
      ...cvProfile,
      email,
      ...(profile?.profileImage === templatePhoto ? { profileImage: "" } : {}),
      ...(isTemplateProfile && profile?.phone === "+92 300 0000000" ? { phone: "" } : {}),
    };

    if (profile) {
      profile.set(contact);
      await profile.save();
    } else {
      await Profile.create(contact);
    }

    for (const [index, { title, description, technologies, ...defaults }] of cvProjects.entries()) {
      const project = await Project.findOne({ title }).collation({ locale: "en", strength: 2 });
      if (project) {
        project.set({ description, technologies });
        await project.save();
        continue;
      }

      const templateTitle = templateProjects[index];
      const template = templateTitle ? await Project.findOne({ title: templateTitle, githubUrl: "https://github.com" }) : null;
      if (template) {
        template.set({ title, description, technologies, ...defaults, githubUrl: undefined, liveUrl: undefined });
        await template.save();
      } else {
        await Project.create({ title, description, technologies, ...defaults });
      }
    }

    for (const { category, names } of cvSkills) {
      for (const name of names) {
        await Skill.updateOne({ name }, { $setOnInsert: { name, category } }, {
          collation: { locale: "en", strength: 2 }, upsert: true, runValidators: true,
        });
      }
    }

    for (const [platform, url, templateUrl, icon] of [
      ["GitHub", "https://github.com/Osama-Ali-arch", "https://github.com", "github"],
      ["LinkedIn", "https://www.linkedin.com/in/usama-ali-b7b405352/", "https://linkedin.com", "linkedin"],
      ["Email", `mailto:${email}`, "mailto:osama@example.com", "mail"],
    ] as const) {
      const existing = await SocialIcon.findOne({ platform }).collation({ locale: "en", strength: 2 });
      if (!existing) await SocialIcon.create({ platform, url, icon });
      else if (existing.url === templateUrl) {
        existing.url = url;
        await existing.save();
      }
    }
    await SocialIcon.deleteOne({ platform: "Twitter", url: "https://twitter.com", icon: "twitter" });

    console.log(`CV synced: profile, ${cvProjects.length} projects, ${cvSkills.reduce((count, group) => count + group.names.length, 0)} CV skills, and contact links.`);
  } finally {
    await mongoose.disconnect();
  }
}

syncCv().catch((error: unknown) => {
  console.error("CV could not be synced.", error instanceof Error ? error.name : "Unknown error");
  process.exitCode = 1;
});
