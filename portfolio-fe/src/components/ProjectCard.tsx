import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ExternalLink, Code2 } from "lucide-react";
import { resolveUrl } from "../api/client";
import type { Project } from "../types";
import "./ProjectCard.css";

gsap.registerPlugin(ScrollTrigger);

interface ProjectCardProps {
  project: Project;
  featured?: boolean;
  animatedByParent?: boolean;
  onClick?: () => void;
}

export const ProjectCard = ({ project, featured, animatedByParent, onClick }: ProjectCardProps) => {
  const cardRef = useRef<HTMLElement>(null);
  const imgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (animatedByParent) return;

    const card = cardRef.current;
    const img = imgRef.current;
    if (!card || !img) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      img.style.clipPath = "inset(0% 0% 0% 0%)";
      return;
    }

    gsap.set(img, { clipPath: "inset(0% 100% 0% 0%)" });
    gsap.to(img, {
      clipPath: "inset(0% 0% 0% 0%)",
      duration: 1.2,
      ease: "power3.inOut",
      scrollTrigger: {
        trigger: card,
        start: "top 80%",
        toggleActions: "play none none reverse",
      },
    });

    gsap.fromTo(
      card.querySelector(".project-card__content"),
      { opacity: 0, y: 30 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        delay: 0.4,
        scrollTrigger: {
          trigger: card,
          start: "top 75%",
          toggleActions: "play none none reverse",
        },
      }
    );
  }, [animatedByParent]);

  useEffect(() => {
    if (!animatedByParent) return;
    const img = imgRef.current;
    const content = cardRef.current?.querySelector(".project-card__content");
    if (img) gsap.set(img, { clipPath: "inset(0% 100% 0% 0%)" });
    if (content) gsap.set(content, { opacity: 0, y: 30 });
  }, [animatedByParent]);

  return (
    <article
      ref={cardRef}
      className={`project-card ${featured ? "project-card--featured" : ""}`}
      onClick={onClick}
      data-track={`project:${project.title}`}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onClick?.()}
    >
      <div className="project-card__image-wrap">
        <div ref={imgRef} className="project-card__image-reveal">
          <img src={resolveUrl(project.thumbnail)} alt={project.title} loading="lazy" />
          <div className="project-card__overlay" />
        </div>
      </div>
      <div className="project-card__content">
        <span className="section-label">{project.featured ? "Featured" : "Project"}</span>
        <h3 className="project-card__title">{project.title}</h3>
        <p className="project-card__desc">{project.description}</p>
        <div className="project-card__tags">
          {project.technologies.map((t) => (
            <span key={t} className="project-card__tag">{t}</span>
          ))}
        </div>
        <div className="project-card__links">
          {project.githubUrl && (
            <a href={project.githubUrl} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} data-track={`project-github:${project.title}`}>
              <Code2 size={16} /> Code
            </a>
          )}
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} data-track={`project-live:${project.title}`}>
              <ExternalLink size={16} /> Live
            </a>
          )}
        </div>
      </div>
    </article>
  );
};
