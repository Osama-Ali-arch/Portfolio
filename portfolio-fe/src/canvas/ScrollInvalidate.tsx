import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { subscribeScrollAct } from "../scroll/scrollActStore";

/** Keeps demand frameloop alive: invalidate on scroll + low-rate ambient ticks */
export const ScrollInvalidate = () => {
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    const unsub = subscribeScrollAct(() => invalidate());
    const interval = window.setInterval(invalidate, 1000 / 24);
    return () => {
      unsub();
      window.clearInterval(interval);
    };
  }, [invalidate]);

  return null;
};
