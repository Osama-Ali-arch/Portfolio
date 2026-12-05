import { TextReveal } from "../components/TextReveal";
import { Mail } from "lucide-react";
import { getLinkProps } from "../utils/linkUrl";
import type { Profile, SocialIcon } from "../types";

interface ContactSceneProps {
  profile: Profile | null;
  social: SocialIcon[];
}

export const ContactScene = ({ profile, social }: ContactSceneProps) => (
  <section id="contact" className="section contact">
    <div className="contact__spotlight" aria-hidden="true" />
    <div className="container contact__inner">
      <TextReveal>
        <p className="section-label">Start a Project</p>
        <h2 className="section-title">Let’s build something</h2>
        <p className="contact__subtitle">Tell me what you’re building, what you need, and when you’d like to launch.</p>
      </TextReveal>
      {profile?.email && (
        <TextReveal delay={0.2}>
          <a href={`mailto:${profile.email}`} className="contact__email-btn" data-track="email:Contact">
            <Mail size={20} /> {profile.email}
          </a>
        </TextReveal>
      )}
      <TextReveal delay={0.3}>
        <div className="contact__social">
          {social.filter((link) => /^(https?:\/\/|mailto:)/i.test(link.url)).map((link) => (
            <a key={link._id ?? link.platform} href={link.url} {...getLinkProps(link.url)} className="contact__social-link" data-track={`social:${link.platform}`}>
              {link.platform}
            </a>
          ))}
        </div>
      </TextReveal>
    </div>
  </section>
);
