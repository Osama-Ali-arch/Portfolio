import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TextReveal } from "../components/TextReveal";
import { Mail } from "lucide-react";
import { getLinkProps } from "../utils/linkUrl";
import type { Profile, SocialIcon } from "../types";
import "./ContactScene.css";

gsap.registerPlugin(ScrollTrigger);

interface ContactSceneProps {
  profile: Profile | null;
  social: SocialIcon[];
}

export const ContactScene = ({ profile, social }: ContactSceneProps) => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    gsap.fromTo(
      section,
      { "--contact-glow": 0 } as gsap.TweenVars,
      {
        "--contact-glow": 1,
        ease: "power2.out",
        scrollTrigger: {
          trigger: section,
          start: "top 80%",
          toggleActions: "play none none reverse",
        },
      }
    );
  }, []);

  return (
    <section id="contact" ref={sectionRef} className="section contact">
      <div className="contact__spotlight" aria-hidden="true" />
      <div className="container contact__inner">
        <TextReveal>
          <p className="section-label">Start a Project</p>
          <h2 className="section-title">Let's build something</h2>
          <p className="contact__subtitle">
            Tell me about your product, timeline, and goals — I'll reply with next steps.
          </p>
        </TextReveal>
        {profile?.email && (
          <TextReveal delay={0.2}>
            <a href={`mailto:${profile.email}`} className="contact__email-btn" data-track="email:Contact">
              <Mail size={20} />
              {profile.email}
            </a>
          </TextReveal>
        )}
        <TextReveal delay={0.3}>
          <div className="contact__social">
            {social.map((link) => (
              <a
                key={link._id ?? link.platform}
                href={link.url}
                {...getLinkProps(link.url)}
                className="contact__social-link"
                data-track={`social:${link.platform}`}
              >
                {link.platform}
              </a>
            ))}
          </div>
        </TextReveal>
      </div>
    </section>
  );
};
