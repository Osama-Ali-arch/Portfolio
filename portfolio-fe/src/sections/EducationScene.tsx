import { TextReveal } from "../components/TextReveal";
import type { Academia } from "../types";
import "./EducationScene.css";

interface EducationSceneProps {
  academia: Academia[];
}

export const EducationScene = ({ academia }: EducationSceneProps) => (
  <section id="education" className="section education">
    <div className="container">
      <TextReveal>
        <p className="section-label">Background</p>
        <h2 className="section-title">Education</h2>
      </TextReveal>

      <div className="education__timeline">
        {academia.map((item, i) => (
          <TextReveal key={item._id ?? i} delay={i * 0.12}>
            <div className="education__timeline-item">
              <div className="education__timeline-track" aria-hidden="true">
                <span className="education__timeline-dot" />
                {i < academia.length - 1 && <span className="education__timeline-line" />}
              </div>

              <div className="education__timeline-content">
                <time className="education__year">
                  {item.startYear} — {item.endYear ?? "Present"}
                </time>
                <h3 className="education__degree">{item.degree}</h3>
                <p className="education__institute">{item.instituteName}</p>
                <p className="education__field">{item.fieldOfStudy}</p>
                {item.grade && <span className="education__grade">{item.grade}</span>}
                {item.description && <p className="education__desc">{item.description}</p>}
              </div>
            </div>
          </TextReveal>
        ))}
      </div>
    </div>
  </section>
);
