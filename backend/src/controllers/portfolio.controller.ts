import type { Request, Response } from "express";
import { SiteSettings, publicSettingsFields } from "../model/SiteSettings.model.js";
import { Profile } from "../model/Profile.model.js";
import { Project } from "../model/Projects.model.js";
import { Skill } from "../model/Skills.model.js";
import { Service } from "../model/Service.model.js";
import { SocialIcon } from "../model/SocialIcons.model.js";

export const getPortfolio = async (_req: Request, res: Response): Promise<void> => {
  const [profile, projects, skills, services, social, settings] = await Promise.all([
    Profile.findOne(),
    Project.find().sort({ featured: -1, createdAt: -1 }),
    Skill.find().sort({ category: 1, level: -1 }),
    Service.find().sort({ order: 1, createdAt: 1 }),
    SocialIcon.find().sort({ createdAt: 1 }),
    SiteSettings.findById("portfolio").select(publicSettingsFields).lean(),
  ]);

  res.json({
    success: true,
    data: { profile, projects, skills, services, social, settings },
  });
};
