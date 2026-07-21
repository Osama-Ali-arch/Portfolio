import { useEffect } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useActScrollTriggers } from "./useActScrollTriggers";

interface ScrollOrchestratorProps {
  ready: boolean;
}

export const ScrollOrchestrator = ({ ready }: ScrollOrchestratorProps) => {
  useActScrollTriggers(ready);

  useEffect(() => {
    if (!ready) return;
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 300);
    return () => window.clearTimeout(t);
  }, [ready]);

  return null;
};
