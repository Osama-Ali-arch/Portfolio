import { useRef, useState, type CSSProperties } from "react";
import { resolveUrl } from "../api/client";
import { getLinkProps } from "../utils/linkUrl";
import type { Project } from "../types";
import { useProjectStory } from "./useProjectStory";

const ProjectFeature = ({ project, id }: { project: Project; id: string }) => {
  const images = [...new Set([project.thumbnail, ...(project.images ?? [])].filter(Boolean))];
  const [imageIndex, setImageIndex] = useState(0);
  const image = images[imageIndex] ?? images[0];
  const src = resolveUrl(image ?? "");
  const live = project.liveUrl && /^https?:\/\//i.test(project.liveUrl) ? project.liveUrl : "";
  const code = project.githubUrl && /^https?:\/\//i.test(project.githubUrl) ? project.githubUrl : "";

  return (
    <article id={id} className="case" tabIndex={-1} data-track={`project:${project.title}`}>
      <div className="case__copy">
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        {project.company && (
          <p className="case__contribution">
            I worked on this project as part of the{" "}
            <a href={project.company.url} {...getLinkProps(project.company.url)}>{project.company.name}</a> team.
          </p>
        )}
        <ul className="case__tags" aria-label="Technologies">
          {project.technologies.map((technology) => <li key={technology}>{technology}</li>)}
        </ul>
        {(live || code) && (
          <div className="case__links">
            {live && <a href={live} {...getLinkProps(live)} data-track={`project-visit:${project.title}`}>Visit site</a>}
            {code && <a href={code} {...getLinkProps(code)} data-track={`project-code:${project.title}`}>View source</a>}
          </div>
        )}
      </div>
      <div className="case__media">
        <div className="case__stage">
          <div className="case__preview">
            <div className="case__image">
              {src && <img key={src} src={src} alt={`${project.title} preview ${imageIndex + 1}`} loading="lazy" decoding="async" onError={({ currentTarget }) => { currentTarget.hidden = true; }} />}
            </div>
          </div>
        </div>
        {images.length > 1 && (
          <div className="case__gallery" role="group" aria-label={`${project.title} screenshots`}>
            <button type="button" onClick={() => setImageIndex((index) => (index + images.length - 1) % images.length)}>Previous image</button>
            <span aria-live="polite">{imageIndex + 1} / {images.length}</span>
            <button type="button" onClick={() => setImageIndex((index) => (index + 1) % images.length)}>Next image</button>
          </div>
        )}
      </div>
    </article>
  );
};

export function ProjectShowcase({ projects }: { projects: Project[] }) {
  const story = useRef<HTMLDivElement>(null);
  useProjectStory(story, projects);

  return (
    <section id="projects" className="section project-showcase" aria-labelledby="work-title">
      <div className="container">
        <div ref={story} className="work-story" style={{ "--work-steps": Math.max(0, projects.length - 1) } as CSSProperties}>
          <div className="work-story__panel">
            <h2 id="work-title" className="section-title">Selected work</h2>
            <div className="work-list">
              {projects.map((project, index) => (
                <ProjectFeature key={project._id ?? project.title} id={`work-${index + 1}`} project={project} />
              ))}
            </div>
            <div className="work-story__progress" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
}
