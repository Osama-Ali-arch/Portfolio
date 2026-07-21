import { useState } from "react";
import { TextReveal } from "../components/TextReveal";
import { ProjectCard } from "../components/ProjectCard";
import type { Project } from "../types";
import "./ProjectsGallery.css";

interface ProjectsGalleryProps {
  projects: Project[];
}

export const ProjectsGallery = ({ projects }: ProjectsGalleryProps) => {
  const [selected, setSelected] = useState<Project | null>(null);

  return (
    <section id="projects" className="section projects">
      <div className="projects__pin-wrap">
        <div className="container">
          <TextReveal>
            <p className="section-label">Selected Work</p>
            <h2 className="section-title">Projects</h2>
          </TextReveal>
          <div className="projects__grid">
            {projects.map((project) => (
              <ProjectCard
                key={project._id ?? project.title}
                project={project}
                featured={project.featured}
                // animatedByParent — disabled with 3-act scroll triggers
                onClick={() => setSelected(project)}
              />
            ))}
          </div>
        </div>
      </div>

      {selected && (
        <div className="project-modal" onClick={() => setSelected(null)} role="dialog">
          <div className="project-modal__content glass-panel" onClick={(e) => e.stopPropagation()}>
            <button className="project-modal__close" onClick={() => setSelected(null)}>×</button>
            <h2>{selected.title}</h2>
            <p>{selected.description}</p>
            <div className="project-card__tags">
              {selected.technologies.map((t) => (
                <span key={t} className="project-card__tag">{t}</span>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
