import { useTheme } from "../components/ThemeProvider";
import { ProjectCard } from "../components/ProjectCard";
import { ProjectShowcase } from "./ProjectShowcase";
import type { Project } from "../types";
import "./ProjectsGallery.css";

interface ProjectsGalleryProps {
  projects: Project[];
}

export const ProjectsGallery = ({ projects }: ProjectsGalleryProps) => {
  const { reducedMotion } = useTheme();

  if (!projects.length) {
    return (
      <section id="projects" className="section projects projects--empty">
        <div className="container">
          <p className="projects__empty-copy">Projects will appear here once added from the admin panel.</p>
        </div>
      </section>
    );
  }

  if (reducedMotion) {
    return (
      <section id="projects" className="section projects projects--reduced">
        <div className="container">
          <div className="projects__grid">
            {projects.map((project) => (
              <ProjectCard
                key={project._id ?? project.title}
                project={project}
                featured={project.featured}
              />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return <ProjectShowcase projects={projects} />;
};
