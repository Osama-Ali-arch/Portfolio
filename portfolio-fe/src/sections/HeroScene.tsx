import { useMemo } from "react";
import { TypewriterText, RoleTypewriter, parseDesignations } from "../components/TypewriterText";
import { ResumeButton } from "../components/ResumeButton";
import { useScroll } from "../scroll/ScrollProvider";
import type { Profile } from "../types";
import "./HeroScene.css";

interface HeroSceneProps {
  profile: Profile | null;
}

export const HeroScene = ({ profile }: HeroSceneProps) => {
  const { scrollTo } = useScroll();
  const name = profile?.name ?? "Osama Ali";
  const roles = useMemo(
    () => parseDesignations(profile?.designation),
    [profile?.designation]
  );

  return (
    <section id="hero" className="hero section">
      <div className="container hero__content">
        <p className="hero__label section-label">Digital Product Studio</p>
        <h1 className="hero__name display">
          <TypewriterText text={name} speed={85} />
        </h1>
        <p className="hero__role">
          <RoleTypewriter roles={roles} startDelay={name.length * 85 + 400} />
        </p>
        <div className="hero__cta">
          <button
            type="button"
            className="hero__project-btn"
            onClick={() => scrollTo("#contact")}
            data-track="cta:Start a project"
          >
            Start a project
          </button>
          <ResumeButton url={profile?.resumeUrl} variant="primary" />
        </div>
      </div>
    </section>
  );
};
