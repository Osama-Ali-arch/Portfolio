import { useEffect, type RefObject } from "react";
import type { Project } from "../types";

export function useProjectStory(storyRef: RefObject<HTMLDivElement | null>, projects: Project[]) {
  useEffect(() => {
    const story = storyRef.current;
    const panel = story?.querySelector<HTMLElement>(".work-story__panel");
    if (!story || !panel || projects.length < 2) return;

    const cards = Array.from(panel.querySelectorAll<HTMLElement>(".case"));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let pinned = false;
    let active = -1;
    let stickyTop = 0;
    let travel = 0;
    let disposed = false;

    const paint = () => {
      frame = 0;
      if (!pinned) return;

      const progress = Math.max(0, Math.min(1, (stickyTop - story.getBoundingClientRect().top) / travel));
      story.style.setProperty("--work-progress", progress.toFixed(4));
      const index = Math.round(progress * (cards.length - 1));
      if (index === active) return;

      active = index;
      cards.forEach((card, position) => {
        card.dataset.chapter = position === index ? "current" : position < index ? "past" : "next";
        card.inert = position !== index;
      });
    };

    const schedule = () => {
      if (pinned && !frame) frame = requestAnimationFrame(paint);
    };

    const reset = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      pinned = false;
      active = -1;
      delete story.dataset.pinned;
      story.style.removeProperty("--work-progress");
      cards.forEach((card) => {
        delete card.dataset.chapter;
        card.inert = false;
      });
    };

    const fit = () => {
      if (reducedMotion.matches) {
        reset();
        return;
      }

      story.dataset.pinned = "";
      stickyTop = Number.parseFloat(getComputedStyle(panel).top);
      travel = story.offsetHeight - panel.offsetHeight;
      pinned = panel.offsetHeight + stickyTop + 24 <= window.innerHeight && travel > 0;
      if (pinned) {
        cancelAnimationFrame(frame);
        paint();
      } else {
        reset();
      }
    };

    const openChapter = () => {
      const index = cards.findIndex((card) => `#${card.id}` === window.location.hash);
      if (!pinned || index < 0) return;
      const top = window.scrollY + story.getBoundingClientRect().top - stickyTop + travel * index / (cards.length - 1);
      window.scrollTo({ top, behavior: "instant" });
      cancelAnimationFrame(frame);
      paint();
    };

    fit();
    openChapter();
    void document.fonts?.ready.then(() => {
      if (disposed) return;
      fit();
    });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", fit);
    window.addEventListener("hashchange", openChapter);
    reducedMotion.addEventListener("change", fit);

    return () => {
      disposed = true;
      reset();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", fit);
      window.removeEventListener("hashchange", openChapter);
      reducedMotion.removeEventListener("change", fit);
    };
  }, [storyRef, projects]);
}
