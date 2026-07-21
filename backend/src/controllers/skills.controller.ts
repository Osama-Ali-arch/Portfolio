import type { Request, Response } from "express";
import { Skill } from "../model/Skills.model.js";
import { ApiError } from "../utils/ApiError.js";
import { skillSchema } from "../validators/schemas.js";

export const getSkills = async (_req: Request, res: Response): Promise<void> => {
  const skills = await Skill.find().sort({ category: 1, level: -1 });
  res.json({ success: true, data: skills });
};

export const createSkill = async (req: Request, res: Response): Promise<void> => {
  const data = skillSchema.parse(req.body);
  const skill = await Skill.create(data);
  res.status(201).json({ success: true, data: skill });
};

export const updateSkill = async (req: Request, res: Response): Promise<void> => {
  const data = skillSchema.parse(req.body);
  const skill = await Skill.findByIdAndUpdate(req.params.id, data, {
    new: true,
    runValidators: true,
  });
  if (!skill) throw new ApiError(404, "Skill not found");
  res.json({ success: true, data: skill });
};

export const deleteSkill = async (req: Request, res: Response): Promise<void> => {
  const skill = await Skill.findByIdAndDelete(req.params.id);
  if (!skill) throw new ApiError(404, "Skill not found");
  res.json({ success: true, message: "Skill deleted" });
};
