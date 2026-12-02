import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useTheme } from "../components/ThemeProvider";
import { SECTION_IDS } from "./scrollActs";

gsap.registerPlugin(ScrollTrigger);

export const useActScrollTriggers = (enabled: boolean) => {
  const { reducedMotion } = useTheme();

  useEffect(() => {
    if (!enabled || reducedMotion) return;

    const ctx = gsap.context(() => {
      const hero = document.getElementById(SECTION_IDS.hero);
      const projects = document.getElementById(SECTION_IDS.projects);
      const projectsPin = document.querySelector(".projects__pin-wrap");
      const skills = document.getElementById(SECTION_IDS.skills);
      const services = document.getElementById(SECTION_IDS.services);
      const contact = document.getElementById(SECTION_IDS.contact);
      const contactBtn = document.querySelector(".contact__email-btn");

      if (hero) {
        const heroName = hero.querySelector(".hero__name");
        const heroRole = hero.querySelector(".hero__role");
        const heroScroll = hero.querySelector(".hero__scroll");

        const heroTl = gsap.timeline({
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: "+=100%",
            pin: true,
            pinSpacing: true,
            scrub: 1,
            anticipatePin: 1,
          },
        });

        if (heroName) {
          heroTl.fromTo(heroName, { scale: 1 }, { scale: 0.92, ease: "none", duration: 1 }, 0);
        }
        if (heroRole) {
          heroTl.fromTo(heroRole, { opacity: 1, y: 0 }, { opacity: 0.4, y: -12, ease: "none", duration: 1 }, 0);
        }
        if (heroScroll) {
          heroTl.fromTo(heroScroll, { opacity: 1 }, { opacity: 0, ease: "none", duration: 0.4 }, 0);
        }
      }

      if (projects && projectsPin) {
        const cards = projectsPin.querySelectorAll(".project-card");
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: projects,
            start: "top top",
            end: "+=120%",
            pin: projectsPin,
            pinSpacing: true,
            scrub: 1,
            anticipatePin: 1,
          },
        });

        cards.forEach((card, i) => {
          const img = card.querySelector(".project-card__image-reveal");
          const content = card.querySelector(".project-card__content");
          const start = i * (0.8 / Math.max(cards.length, 1));

          if (img) {
            gsap.set(img, { clipPath: "inset(0% 100% 0% 0%)" });
            tl.to(img, { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.inOut", duration: 0.22 }, start);
          }
          if (content) {
            gsap.set(content, { opacity: 0, y: 30 });
            tl.to(content, { opacity: 1, y: 0, ease: "power2.out", duration: 0.18 }, start + 0.08);
          }
          if (card.classList.contains("project-card--featured")) {
            gsap.set(card, { scale: 0.95 });
            tl.to(card, { scale: 1, ease: "power2.out", duration: 0.18 }, start);
          }
        });
      }

      if (skills) {
        const skillsGrid = skills.querySelector(".skills__grid");
        if (skillsGrid) {
          gsap.fromTo(
            skillsGrid,
            { opacity: 0.7, y: 30 },
            {
              opacity: 1,
              y: 0,
              ease: "power2.out",
              scrollTrigger: {
                trigger: skillsGrid,
                start: "top 85%",
                end: "top 55%",
                scrub: 1,
              },
            }
          );
        }
      }

      if (services) {
        const items = services.querySelectorAll(".services__item");
        if (items.length) {
          gsap.fromTo(
            items,
            { opacity: 0.45, y: 24 },
            {
              opacity: 1,
              y: 0,
              stagger: 0.08,
              ease: "power2.out",
              scrollTrigger: {
                trigger: services,
                start: "top 85%",
                end: "top 45%",
                scrub: 1,
              },
            }
          );
        }
      }

      if (contact && contactBtn) {
        gsap.fromTo(
          contactBtn,
          { scale: 0.9, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: contact,
              start: "top 75%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }
    });

    const refresh = () => ScrollTrigger.refresh();
    refresh();
    window.addEventListener("load", refresh);
    const t = window.setTimeout(refresh, 500);

    return () => {
      window.clearTimeout(t);
      window.removeEventListener("load", refresh);
      ctx.revert();
    };
  }, [enabled, reducedMotion]);
};
