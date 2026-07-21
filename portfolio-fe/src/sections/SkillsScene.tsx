import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TextReveal } from "../components/TextReveal";
import type { Skill } from "../types";
import "./SkillsScene.css";

gsap.registerPlugin(ScrollTrigger);

interface SkillsSceneProps {
  skills: Skill[];
}

export const SkillsScene = ({ skills }: SkillsSceneProps) => {
  const sectionRef = useRef<HTMLElement>(null);

  const grouped = skills.reduce<Record<string, Skill[]>>((acc, skill) => {
    (acc[skill.category] ??= []).push(skill);
    return acc;
  }, {});

  useEffect(() => {
    const bars = sectionRef.current?.querySelectorAll(".skill-bar__fill");
    if (!bars?.length) return;

    bars.forEach((bar) => {
      const level = bar.getAttribute("data-level");
      gsap.fromTo(
        bar,
        { width: "0%" },
        {
          width: `${level}%`,
          duration: 1.2,
          ease: "power2.out",
          scrollTrigger: {
            trigger: bar,
            start: "top 90%",
            toggleActions: "play none none reverse",
          },
        }
      );
    });
  }, [skills]);

  return (
    <section id="skills" ref={sectionRef} className="section skills grid-bg">
      <div className="container">
        <TextReveal>
          <p className="section-label">Expertise</p>
          <h2 className="section-title skills__title">Skills &amp; Technologies</h2>
        </TextReveal>
        <div className="skills__grid">
          {Object.entries(grouped).map(([category, items]) => (
            <div key={category} className="glass-panel skills__group">
              <h3 className="skills__category">{category}</h3>
              {items.map((skill) => (
                <div key={skill._id ?? skill.name} className="skill-bar">
                  <div className="skill-bar__header">
                    <span>{skill.name}</span>
                    <span>{skill.level}%</span>
                  </div>
                  <div className="skill-bar__track">
                    <div className="skill-bar__fill" data-level={skill.level} style={{ width: 0 }} />
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
