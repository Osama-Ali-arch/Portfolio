import { useState, type PointerEvent } from "react";
import { resolveUrl } from "../api/client";
import { getLinkProps } from "../utils/linkUrl";
import type { Project } from "../types";

const tiltProject = (event: PointerEvent<HTMLDivElement>) => {
  if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const media = event.currentTarget;
  const bounds = media.getBoundingClientRect();
  media.style.setProperty("--pitch", `${(0.5 - (event.clientY - bounds.top) / bounds.height) * 12}deg`);
  media.style.setProperty("--yaw", `${((event.clientX - bounds.left) / bounds.width - 0.5) * 14}deg`);
};

const ProjectFeature = ({ project }: { project: Project }) => {
  const images = [...new Set([project.thumbnail, ...(project.images ?? [])].filter(Boolean))];
  const [imageIndex, setImageIndex] = useState(0);
  const image = images[imageIndex] ?? images[0];
  const src = resolveUrl(image ?? "");
  const live = project.liveUrl && /^https?:\/\//i.test(project.liveUrl) ? project.liveUrl : "";
  const code = project.githubUrl && /^https?:\/\//i.test(project.githubUrl) ? project.githubUrl : "";

  return (
    <article className="case" data-track={`project:${project.title}`}>
      <div>
        <div className="case__stage" onPointerMove={tiltProject} onPointerLeave={({ currentTarget }) => {
          currentTarget.style.removeProperty("--pitch");
          currentTarget.style.removeProperty("--yaw");
        }}>
          <div className="case__image">
            {src && <img key={src} src={src} alt={`${project.title} preview ${imageIndex + 1}`} loading="lazy" decoding="async" onError={({ currentTarget }) => { currentTarget.hidden = true; }} />}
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
      <div className="case__copy">
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        <ul className="case__tags" aria-label="Technologies">
          {project.technologies.map((technology) => <li key={technology}>{technology}</li>)}
        </ul>
        <div className="case__links">
          {live && <a href={live} {...getLinkProps(live)} data-track={`project-visit:${project.title}`}>Visit site</a>}
          {code && <a href={code} {...getLinkProps(code)} data-track={`project-code:${project.title}`}>View source</a>}
        </div>
      </div>
    </article>
  );
};

export const ProjectShowcase = ({ projects }: { projects: Project[] }) => (
  <section id="projects" className="section project-showcase" aria-labelledby="work-title">
    <div className="container">
      <h2 id="work-title" className="section-title">Selected work</h2>
      {projects.map((project) => <ProjectFeature key={project._id ?? project.title} project={project} />)}
    </div>
  </section>
);
