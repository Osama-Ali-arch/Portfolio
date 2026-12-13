import { Navbar } from "../components/Navbar";
import { ResumeButton } from "../components/ResumeButton";
import { resumeUrl } from "../site";
import { defaultJourney } from "../journey";
import type { JourneyContent, SiteImages } from "../types";
import { Footer } from "./Footer";

export function JourneyPage({ journey = defaultJourney, resume = resumeUrl, images }: { journey?: JourneyContent; resume?: string; images?: SiteImages | null }) {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Navbar resumeUrl={resume} journey images={images} />
      <main id="main-content" className="journey">
        <header className="section journey__hero">
          <div className="container">
            <p className="section-label">Software engineering experience</p>
            <h1>{journey.heading}</h1>
            <p className="journey__intro">{journey.intro}</p>
          </div>
        </header>
        <div className="section journey__timeline">
          <div className="container journey__body">
            {journey.chapters.map(({ date, title, body }, index) => (
              <article className="journey__chapter" key={`${index}-${date}-${title}`}>
                <div>
                  <p className="section-label">{date}</p>
                  <h2>{title}</h2>
                </div>
                <div>{body.map((paragraph, order) => <p key={`${order}-${paragraph.slice(0, 24)}`}>{paragraph}</p>)}</div>
              </article>
            ))}
            <div className="journey__actions">
              <a className="studio-button" href="/#projects">Explore full-stack projects</a>
              <ResumeButton url={resume} variant="compact" />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
