import { ProjectShowcase } from "./ProjectShowcase";
import type { Project } from "../types";

export const ProjectsGallery = ({ projects }: { projects: Project[] }) => (
  <ProjectShowcase projects={projects} />
);
