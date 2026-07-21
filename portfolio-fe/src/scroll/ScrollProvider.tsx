import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useTheme } from "../components/ThemeProvider";
// import { ScrollActProvider } from "./ScrollActContext";
// import { updateScrollActStore } from "./scrollActStore";

gsap.registerPlugin(ScrollTrigger);

interface ScrollContextValue {
  lenis: Lenis | null;
  scrollTo: (target: string) => void;
}

const ScrollContext = createContext<ScrollContextValue>({ lenis: null, scrollTo: () => {} });

export const useScroll = () => useContext(ScrollContext);

export const ScrollProvider = ({ children }: { children: ReactNode }) => {
  const lenisRef = useRef<Lenis | null>(null);
  const { reducedMotion } = useTheme();

  useEffect(() => {
    // updateScrollActStore(window.scrollY, { reducedMotion });

    if (reducedMotion) {
      // const onScroll = () => updateScrollActStore(window.scrollY, { reducedMotion: true });
      // window.addEventListener("scroll", onScroll, { passive: true });
      // return () => window.removeEventListener("scroll", onScroll);
      return;
    }

    const lenis = new Lenis({
      duration: 1.4,
      easing: (t) => 1 - Math.pow(1 - t, 4),
      smoothWheel: true,
      wheelMultiplier: 0.75,
      touchMultiplier: 1.4,
      lerp: 0.1,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", () => {
      // updateScrollActStore(e.scroll, { reducedMotion: false });
      ScrollTrigger.update();
      // if (e.scroll > 15) {
      //   window.dispatchEvent(new CustomEvent("portfolio-scroll-start"));
      // }
    });

    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  const scrollTo = (target: string) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { duration: 2.2 });
    } else {
      document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <ScrollContext.Provider value={{ lenis: lenisRef.current, scrollTo }}>
      {/* <ScrollActProvider>{children}</ScrollActProvider> */}
      {children}
    </ScrollContext.Provider>
  );
};
