import { cvProfile } from "../cv";

export const AboutScene = ({ bio }: { bio?: string }) => (
  <section id="about" className="section about" aria-labelledby="about-title">
    <div className="container about__layout">
      <h2 id="about-title" className="section-title">About me</h2>
      <div className="about__summary">
        <p>{bio || cvProfile.bio}</p>
        <a className="studio-text-link" href="/journey">Read my journey</a>
      </div>
    </div>
  </section>
);
