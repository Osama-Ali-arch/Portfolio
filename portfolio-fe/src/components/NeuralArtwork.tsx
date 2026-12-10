import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useTheme } from "./themeContext";

const NeuralScene = lazy(() => import("../canvas/NeuralScene"));
const defaultPoster = "/neural.webp";

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function NeuralArtwork({ className = "", playing, poster }: { className?: string; playing: boolean; poster?: string }) {
  const { reducedMotion } = useTheme();
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(false);
  const [rendered, setRendered] = useState(false);
  const showCanvas = useCallback(() => setRendered(true), []);
  const showPoster = useCallback(() => setRendered(false), []);

  useEffect(() => {
    if (reducedMotion || !ref.current || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setReady(true);
      setVisible(entry.isIntersecting);
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [reducedMotion]);

  return (
    <div ref={ref} className={`neural-art ${className}`} aria-hidden="true">
      <img className={`neural-art__poster ${rendered && !reducedMotion ? "neural-art__poster--hidden" : ""}`} src={poster || defaultPoster} alt="" width="780" height="780" fetchPriority="high" onError={({ currentTarget }) => {
        if (currentTarget.getAttribute("src") !== defaultPoster) currentTarget.src = defaultPoster;
      }} />
      {ready && !reducedMotion && (
        <SceneBoundary>
          <Suspense fallback={null}>
            <NeuralScene active={visible} playing={playing} onReady={showCanvas} onLost={showPoster} />
          </Suspense>
        </SceneBoundary>
      )}
    </div>
  );
}
