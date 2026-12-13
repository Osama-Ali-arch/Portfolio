import type { Request, Response } from "express";
import { Project } from "../model/Projects.model.js";
import { ApiError } from "../utils/ApiError.js";
import { projectSchema } from "../validators/schemas.js";
import { releaseUrlsIfUnused, removedMediaUrls } from "../utils/media.js";

function projectMedia(project: { thumbnail?: string; images?: string[] }): string[] {
  return [project.thumbnail ?? "", ...(project.images ?? [])].filter(Boolean);
}

export const getProjects = async (_req: Request, res: Response): Promise<void> => {
  const projects = await Project.find().sort({ createdAt: -1 });
  res.json({ success: true, data: projects });
};

export const getProject = async (req: Request, res: Response): Promise<void> => {
  const project = await Project.findById(req.params.id);
  if (!project) throw new ApiError(404, "Project not found");
  res.json({ success: true, data: project });
};

export const createProject = async (req: Request, res: Response): Promise<void> => {
  const data = projectSchema.parse(req.body);
  const project = await Project.create(data);
  res.status(201).json({ success: true, data: project });
};

export const updateProject = async (req: Request, res: Response): Promise<void> => {
  const data = projectSchema.parse(req.body);
  const existing = await Project.findById(req.params.id);
  if (!existing) throw new ApiError(404, "Project not found");

  const removed = removedMediaUrls(projectMedia(existing), projectMedia(data));
  const project = await Project.findByIdAndUpdate(req.params.id, data, {
    new: true,
    runValidators: true,
  });
  if (!project) throw new ApiError(404, "Project not found");

  await releaseUrlsIfUnused(removed);
  res.json({ success: true, data: project });
};

export const deleteProject = async (req: Request, res: Response): Promise<void> => {
  const project = await Project.findByIdAndDelete(req.params.id);
  if (!project) throw new ApiError(404, "Project not found");
  await releaseUrlsIfUnused(projectMedia(project));
  res.json({ success: true, message: "Project deleted" });
};
