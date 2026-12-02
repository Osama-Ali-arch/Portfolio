import { TextReveal } from "../components/TextReveal";
import { ResumeButton } from "../components/ResumeButton";
import { resolveUrl } from "../api/client";
import type { Profile } from "../types";
import "./AboutScene.css";

interface AboutSceneProps {
  profile: Profile | null;
}

export const AboutScene = ({ profile }: AboutSceneProps) => (
  <section id="about" className="section about">
    <div className="container about__grid">
      <TextReveal>
        <p className="section-label">The Studio</p>
        <h2 className="section-title">Building products that ship</h2>
      </TextReveal>
      <div className="about__content">
        <TextReveal delay={0.2}>
          <div className="about__image-wrap">
            <img
              src={resolveUrl(profile?.profileImage ?? "")}
              alt={profile?.name ?? "Profile"}
              className="about__image"
            />
            <div className="about__image-glow" />
          </div>
        </TextReveal>
        <TextReveal delay={0.3}>
          <div className="glass-panel about__bio">
            <p>{profile?.bio ?? "Add your bio from the admin panel."}</p>
            <div className="about__meta">
              {profile?.email && <span>{profile.email}</span>}
              {profile?.location && <span>{profile.location}</span>}
              {profile?.phone && <span>{profile.phone}</span>}
            </div>
            {profile?.resumeUrl && (
              <div className="about__resume">
                <ResumeButton url={profile.resumeUrl} variant="ghost" />
              </div>
            )}
          </div>
        </TextReveal>
      </div>
    </div>
  </section>
);
