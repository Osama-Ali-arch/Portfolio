import { cvProfile } from "../cv";

export const AboutScene = ({ bio, portrait, onPortraitError }: {
  bio?: string;
  portrait: string;
  onPortraitError: () => void;
}) => (
  <section id="about" className="section about" aria-labelledby="about-title">
    <div className="container about__layout about__layout--portrait">
      <div className="about__copy">
        <h2 id="about-title" className="section-title">About me</h2>
        <div className="about__summary">
          <p>{bio || cvProfile.bio}</p>
          <a className="studio-text-link" href="/journey">Read my journey</a>
        </div>
      </div>
      <img
        className="about-portrait"
        src={portrait}
        onError={onPortraitError}
        alt="Portrait of Osama Ali"
        width={1322}
        height={1190}
        data-portrait-end
      />
    </div>
  </section>
);
