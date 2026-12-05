import { useEffect, useRef, useState } from "react";
import { NeuralArtwork } from "../components/NeuralArtwork";
import { useTheme } from "../components/themeContext";
import { cvProfile } from "../cv";
import type { Profile } from "../types";

export function HeroScene({ profile }: { profile: Profile | null }) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const { reducedMotion } = useTheme();
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const hero = section.current;
    const frame = stage.current;
    if (!hero || !frame || reducedMotion) return;

    let pending = 0;
    let previous = "";
    const paint = () => {
      pending = 0;
      const distance = Math.max(1, hero.offsetHeight - frame.offsetHeight);
      const progress = Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / distance)).toFixed(3);
      if (progress === previous) return;
      previous = progress;
      hero.style.setProperty("--entrance-progress", progress);
      hero.dispatchEvent(new Event("portfolio:entrance"));
    };
    const schedule = () => {
      if (!pending) pending = requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(pending);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      hero.style.removeProperty("--entrance-progress");
    };
  }, [reducedMotion]);

  return (
    <section id="hero" className="hero" ref={section} aria-labelledby="hero-name">
      <div className="hero__stage" ref={stage}>
        <div className="container hero__layout">
          <div className="hero__content">
            <p className="section-label">{profile?.designation || cvProfile.designation}</p>
            <h1 id="hero-name" className="hero__name">{profile?.name && profile.name !== cvProfile.name ? profile.name : "Osama Ali"}</h1>
            <p className="hero__intro">I build full-stack web apps, from the interface you use to the APIs and integrations behind it.</p>
            <div className="hero__cta">
              <a href="#projects" className="studio-button" data-track="cta:View selected work">Explore work</a>
            </div>
          </div>
          <NeuralArtwork className="hero__art" playing={playing} />
        </div>
        <div className="hero__tools">
          <a href="#about">Scroll to explore</a>
          <button type="button" className="hero__motion" onClick={() => setPlaying((enabled) => !enabled)}>
            {playing ? "Pause animation" : "Resume animation"}
          </button>
        </div>
      </div>
    </section>
  );
}
