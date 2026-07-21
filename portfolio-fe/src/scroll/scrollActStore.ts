import { computeActVisualState, type ActVisualState } from "./scrollActs";

const defaultState = computeActVisualState(0);

export const scrollActStore: ActVisualState = { ...defaultState };

type Listener = (state: ActVisualState) => void;
let listener: Listener | null = null;

export const subscribeScrollAct = (fn: Listener): (() => void) => {
  listener = fn;
  return () => {
    if (listener === fn) listener = null;
  };
};

const reducedMotionState = (progress: number, scrollY: number): ActVisualState => {
  const base = computeActVisualState(progress, scrollY);
  return {
    ...base,
    networkIntensity: 0.35,
    lineOpacity: 0.04,
    codeLayerOpacity: 0.12,
  };
};

export const updateScrollActStore = (
  scrollY: number,
  options?: { reducedMotion?: boolean }
): ActVisualState => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const progress = max > 0 ? Math.max(0, Math.min(1, scrollY / max)) : 0;
  const next = options?.reducedMotion
    ? reducedMotionState(progress, scrollY)
    : computeActVisualState(progress, scrollY);
  Object.assign(scrollActStore, next);
  listener?.(next);
  return next;
};
