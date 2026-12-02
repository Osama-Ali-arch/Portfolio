import { useEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ExternalLink } from "lucide-react";
import { resolveUrl } from "../api/client";
import type { Project } from "../types";
import "./ProjectShowcase.css";

gsap.registerPlugin(ScrollTrigger);

interface ProjectShowcaseProps {
  projects: Project[];
}

interface SlideData {
  project: Project;
  images: string[];
}

const getProjectImages = (project: Project): string[] => {
  const raw =
    project.images?.length > 0
      ? project.images
      : project.thumbnail
        ? [project.thumbnail]
        : [];
  return raw.map(resolveUrl).filter(Boolean);
};

const preloadImages = (urls: string[]) => {
  urls.slice(0, 8).forEach((src) => {
    const img = new Image();
    img.src = src;
  });
};

export const ProjectShowcase = ({ projects }: ProjectShowcaseProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const slides = useMemo<SlideData[]>(
    () =>
      projects.map((project) => ({
        project,
        images: getProjectImages(project),
      })),
    [projects]
  );

  useEffect(() => {
    preloadImages(slides.flatMap((s) => s.images));
  }, [slides]);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage || slides.length === 0) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const slideEls = gsap.utils.toArray<HTMLElement>(".project-slide", stage);
    const isMobile = () => window.matchMedia("(max-width: 768px)").matches;
    const unitsPerSlide = () => (isMobile() ? 0.85 : 1.15);

    const setActiveAria = (active: number) => {
      slideEls.forEach((el, i) => {
        el.setAttribute("aria-hidden", i === active ? "false" : "true");
      });
    };

    slideEls.forEach((slide, i) => {
      const imgs = gsap.utils.toArray<HTMLElement>(".project-slide__img", slide);
      const copy = slide.querySelector<HTMLElement>(".project-slide__copy");
      gsap.set(slide, { autoAlpha: i === 0 ? 1 : 0, zIndex: i === 0 ? 2 : 1 });
      imgs.forEach((img, j) => {
        gsap.set(img, {
          autoAlpha: i === 0 && j === 0 ? 1 : 0,
          scale: i === 0 && j === 0 ? 1 : 1.12,
        });
      });
      if (copy) gsap.set(copy, { autoAlpha: i === 0 ? 1 : 0, y: i === 0 ? 0 : 32 });
    });
    setActiveAria(0);

    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: () => `+=${Math.max(slides.length, 1) * window.innerHeight * unitsPerSlide()}`,
        pin: stage,
        scrub: true,
        invalidateOnRefresh: true,
        anticipatePin: 1,
        onUpdate: (self) => {
          const idx = Math.min(
            slides.length - 1,
            Math.floor(self.progress * slides.length * 0.999)
          );
          setActiveAria(idx);
        },
      },
    });

    slides.forEach((slide, i) => {
      const el = slideEls[i];
      if (!el) return;

      const imgs = gsap.utils.toArray<HTMLElement>(".project-slide__img", el);
      const copy = el.querySelector<HTMLElement>(".project-slide__copy");
      const hold = 0.55;
      const cross = 0.45;

      // Intra-project image morph (Vista-style pic animation)
      if (imgs.length > 1) {
        for (let j = 0; j < imgs.length - 1; j++) {
          const pos = tl.duration();
          tl.to(imgs[j], { autoAlpha: 0, scale: 1.08, duration: cross }, pos);
          tl.fromTo(
            imgs[j + 1],
            { autoAlpha: 0, scale: 1.14 },
            { autoAlpha: 1, scale: 1, duration: cross },
            pos
          );
        }
      }

      tl.to({}, { duration: hold });

      if (i >= slides.length - 1) return;

      const next = slideEls[i + 1];
      const nextImgs = gsap.utils.toArray<HTMLElement>(".project-slide__img", next);
      const nextCopy = next.querySelector<HTMLElement>(".project-slide__copy");
      const pos = tl.duration();

      tl.set(next, { zIndex: 3 }, pos);
      tl.to(el, { autoAlpha: 0, duration: cross }, pos);
      if (copy) tl.to(copy, { autoAlpha: 0, y: -24, duration: cross * 0.85 }, pos);
      imgs.forEach((img) => {
        tl.to(img, { scale: 1.16, duration: cross }, pos);
      });

      tl.fromTo(next, { autoAlpha: 0 }, { autoAlpha: 1, duration: cross }, pos);
      if (nextImgs[0]) {
        tl.fromTo(
          nextImgs[0],
          { autoAlpha: 0, scale: 1.14 },
          { autoAlpha: 1, scale: 1, duration: cross },
          pos
        );
      }
      if (nextCopy) {
        tl.fromTo(
          nextCopy,
          { autoAlpha: 0, y: 32 },
          { autoAlpha: 1, y: 0, duration: cross * 0.9 },
          pos + cross * 0.12
        );
      }
      tl.set(el, { zIndex: 1 }, pos + cross);
    });

    requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
    };
  }, [slides]);

  if (slides.length === 0) return null;

  return (
    <section id="projects" ref={sectionRef} className="project-showcase">
      <div ref={stageRef} className="project-showcase__stage">
        {slides.map(({ project, images }, i) => (
          <article
            key={project._id ?? `${project.title}-${i}`}
            className="project-slide"
            data-track={`project:${project.title}`}
            aria-hidden={i !== 0}
          >
            <div className="project-slide__media" aria-hidden="true">
              {(images.length ? images : [""]).map((src, j) => (
                <div key={`${project._id ?? project.title}-img-${j}`} className="project-slide__img">
                  {src ? (
                    <img
                      src={src}
                      alt=""
                      loading={i === 0 && j === 0 ? "eager" : "lazy"}
                      decoding="async"
                    />
                  ) : (
                    <div className="project-slide__placeholder" />
                  )}
                </div>
              ))}
              <div className="project-slide__veil" />
            </div>

            <div className="project-slide__copy">
              <h3 className="project-slide__title">{project.title}</h3>
              <p className="project-slide__desc">{project.description}</p>
              <div className="project-slide__tags">
                {project.technologies.map((t) => (
                  <span key={t} className="project-slide__tag">
                    {t}
                  </span>
                ))}
              </div>
              <div className="project-slide__links">
                <button
                  type="button"
                  className="project-slide__visit"
                  data-track={`project-visit:${project.title}`}
                >
                  <ExternalLink size={16} /> Visit Site
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
