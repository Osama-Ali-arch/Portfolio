import { useEffect, useRef, useState } from "react";
import { resolveUrl } from "../api/client";
import { NeuralArtwork } from "../components/NeuralArtwork";
import { parseDesignations, RoleTypewriter } from "../components/TypewriterText";
import { useTheme } from "../components/themeContext";
import { cvProfile } from "../cv";
import type { Profile } from "../types";
import { AboutScene } from "./AboutScene";
import { connectPortraitTravel, portraitAssets } from "./portraitTravel";

const clamp = (value: number) => Math.max(0, Math.min(1, value));

export function HeroScene({ profile, artwork }: { profile: Profile | null; artwork?: string }) {
  const story = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLElement>(null);
  const { reducedMotion } = useTheme();
  const [playing, setPlaying] = useState(true);
  const [failedHeroPortrait, setFailedHeroPortrait] = useState("");
  const [failedAboutPortrait, setFailedAboutPortrait] = useState("");
  const name = profile?.name && profile.name !== cvProfile.name ? profile.name : "Osama Ali";
  const heroEyebrow = profile?.heroEyebrow?.trim();
  const designation = (!heroEyebrow && profile?.designation === cvProfile.heroEyebrow)
    ? cvProfile.designation
    : profile?.designation || cvProfile.designation;
  const roles = parseDesignations(designation);
  const heroPortrait = resolveUrl(profile?.heroPortrait ?? "");
  const aboutPortrait = resolveUrl(profile?.aboutPortrait ?? "");
  const frontPortrait = heroPortrait && heroPortrait !== failedHeroPortrait ? heroPortrait : portraitAssets.front;
  const sidePortrait = aboutPortrait && aboutPortrait !== failedAboutPortrait ? aboutPortrait : portraitAssets.side;

  const fallBackToHeroPortrait = () => setFailedHeroPortrait(heroPortrait);
  const fallBackToAboutPortrait = () => setFailedAboutPortrait(aboutPortrait);

  useEffect(() => {
    const track = story.current;
    const opening = hero.current;
    if (!track || !opening || reducedMotion) return;

    let pending = 0;
    let previous = "";
    const paint = () => {
      pending = 0;
      portrait?.paint();
      const bounds = opening.getBoundingClientRect();
      const progress = clamp(-bounds.top / Math.max(bounds.height, 1));
      const next = progress.toFixed(3);
      if (next === previous) return;
      previous = next;
      track.style.setProperty("--story-progress", next);
      track.dispatchEvent(new Event("portfolio:story"));
    };
    const schedule = () => {
      if (!pending) pending = requestAnimationFrame(paint);
    };
    const portrait = playing ? connectPortraitTravel(track, schedule) : undefined;
    paint();
    const resize = new ResizeObserver(schedule);
    resize.observe(opening);
    resize.observe(track);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(pending);
      resize.disconnect();
      portrait?.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      track.style.removeProperty("--story-progress");
    };
  }, [playing, reducedMotion, frontPortrait, sidePortrait]);

  return (
    <div className="portfolio-story" ref={story}>
      <div className="portfolio-story__chapters">
        <section id="hero" className="hero" ref={hero} aria-labelledby="hero-name">
          <div className="portfolio-story__stage">
            <NeuralArtwork className="portfolio-story__art" playing={playing} poster={resolveUrl(artwork ?? "")} />
          </div>
          <div className="hero__frame">
            <div className="container">
              <div className="hero__content">
                <p className="section-label">{heroEyebrow || cvProfile.heroEyebrow}</p>
                <h1 id="hero-name" className="hero__title" aria-label={`${name}, ${roles.join(", ")}`}>
                  <span className="hero__name">{name}</span>{" "}
                  <span className="hero__role">
                    <RoleTypewriter key={designation} roles={roles} paused={!playing} reducedMotion={reducedMotion} />
                  </span>
                </h1>
                <p className="hero__intro">I build web apps that simplify how businesses work.</p>
                <div className="hero__cta">
                  <a href="#projects" className="studio-button" data-track="cta:View selected work">Explore work</a>
                </div>
              </div>
              <img
                className="hero__portrait"
                src={frontPortrait}
                onError={fallBackToHeroPortrait}
                alt="Portrait of Osama Ali"
                width={887}
                height={798}
                fetchPriority="high"
                data-portrait-start
              />
            </div>
            <div className="hero__tools">
              <a href="#about">Scroll to explore</a>
              <button
                type="button"
                className={roles.length > 1 ? "hero__motion hero__motion--roles" : "hero__motion"}
                onClick={() => setPlaying((enabled) => !enabled)}
                hidden={reducedMotion}
              >
                {playing ? "Pause animation" : "Resume animation"}
              </button>
            </div>
          </div>
        </section>
        <AboutScene bio={profile?.bio} portrait={sidePortrait} onPortraitError={fallBackToAboutPortrait} />
      </div>
      <div className="portrait-travel" aria-hidden="true">
        <img src={frontPortrait} alt="" decoding="async" />
        <img src={sidePortrait} alt="" decoding="async" />
      </div>
    </div>
  );
}
