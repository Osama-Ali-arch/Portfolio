import { useMemo, useEffect, useState } from "react";

import { TypewriterText, RoleTypewriter, parseDesignations } from "../components/TypewriterText";

import { ResumeButton } from "../components/ResumeButton";

import type { Profile } from "../types";

import "./HeroScene.css";



interface HeroSceneProps {

  profile: Profile | null;

}



export const HeroScene = ({ profile }: HeroSceneProps) => {

  const [showScrollHint, setShowScrollHint] = useState(true);

  const name = profile?.name ?? "Your Name";

  const roles = useMemo(

    () => parseDesignations(profile?.designation),

    [profile?.designation]

  );



  useEffect(() => {

    const hide = () => setShowScrollHint(false);



    const onScroll = () => {

      if (window.scrollY > 15) hide();

    };



    window.addEventListener("scroll", onScroll, { passive: true });

    window.addEventListener("wheel", hide, { passive: true, once: true });

    window.addEventListener("touchmove", hide, { passive: true, once: true });

    // window.addEventListener("portfolio-scroll-start", hide, { once: true });



    return () => {

      window.removeEventListener("scroll", onScroll);

      window.removeEventListener("wheel", hide);

      window.removeEventListener("touchmove", hide);

      // window.removeEventListener("portfolio-scroll-start", hide);

    };

  }, []);



  return (

    <section id="hero" className="hero section">

      <div className="container hero__content">

        <p className="hero__label section-label">Creative Developer</p>

        <h1 className="hero__name display">

          <TypewriterText text={name} speed={85} />

        </h1>

        <p className="hero__role">

          <RoleTypewriter roles={roles} startDelay={name.length * 85 + 400} />

        </p>

        <div className="hero__resume">

          <ResumeButton url={profile?.resumeUrl} variant="primary" />

        </div>

        {showScrollHint && (

          <div className="hero__scroll">

            <span>Scroll to explore</span>

            <div className="hero__scroll-line" />

          </div>

        )}

      </div>

    </section>

  );

};

