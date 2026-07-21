export const SECTION_IDS = {
  hero: "hero",
  about: "about",
  skills: "skills",
  projects: "projects",
  education: "education",
  contact: "contact",
} as const;

export type ActNumber = 1 | 2 | 3;

export const ACT1_END = 0.25;
export const ACT2_END = 0.8;

export const getScrollProgress = (): number => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (max <= 0) return 0;
  return Math.max(0, Math.min(1, window.scrollY / max));
};

export const getActFromProgress = (progress: number): ActNumber => {
  if (progress < ACT1_END) return 1;
  if (progress < ACT2_END) return 2;
  return 3;
};

export const getSectionProgress = (sectionId: string): number => {
  const el = document.getElementById(sectionId);
  if (!el) return 0;

  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight;
  const total = vh + rect.height;
  const traveled = vh - rect.top;
  return Math.max(0, Math.min(1, traveled / total));
};

let cachedScrollY = -1;
let cachedSectionProgress = { projects: 0, education: 0 };

export const getSectionProgressesCached = (scrollY: number) => {
  if (scrollY === cachedScrollY) return cachedSectionProgress;
  cachedScrollY = scrollY;
  cachedSectionProgress = {
    projects: getSectionProgress(SECTION_IDS.projects),
    education: getSectionProgress(SECTION_IDS.education),
  };
  return cachedSectionProgress;
};

export interface ActVisualState {
  act: ActNumber;
  scrollProgress: number;
  networkIntensity: number;
  lineOpacity: number;
  codeLayerOpacity: number;
  projectsProgress: number;
  educationProgress: number;
}

export const computeActVisualState = (
  scrollProgress: number,
  scrollY?: number
): ActVisualState => {
  const act = getActFromProgress(scrollProgress);
  const { projects: projectsProgress, education: educationProgress } =
    scrollY !== undefined
      ? getSectionProgressesCached(scrollY)
      : {
          projects: getSectionProgress(SECTION_IDS.projects),
          education: getSectionProgress(SECTION_IDS.education),
        };

  let networkIntensity = 1;
  let lineOpacity = 0.09;
  let codeLayerOpacity = 1;

  if (act === 2) {
    lineOpacity = 0.09 + projectsProgress * 0.05;
    if (educationProgress > 0.35) {
      codeLayerOpacity = Math.max(0.4, 1 - educationProgress * 0.5);
    }
  } else if (act === 3) {
    const act3t = (scrollProgress - ACT2_END) / (1 - ACT2_END);
    networkIntensity = 1 - act3t * 0.65;
    lineOpacity = 0.09 - act3t * 0.05;
    codeLayerOpacity = Math.max(0.02, 1 - act3t * 0.98);
  }

  return {
    act,
    scrollProgress,
    networkIntensity,
    lineOpacity,
    codeLayerOpacity,
    projectsProgress,
    educationProgress,
  };
};

// Camera position from scroll progress (act-based curves)
export const getCameraPosition = (progress: number): { x: number; y: number; z: number; lookY: number } => {
  const act = getActFromProgress(progress);

  if (act === 1) {
    const t = progress / ACT1_END;
    return {
      x: 0,
      y: t * 0.3,
      z: 5 - t * 0.8,
      lookY: t * 0.1,
    };
  }

  if (act === 2) {
    const t = (progress - ACT1_END) / (ACT2_END - ACT1_END);
    return {
      x: Math.sin(t * Math.PI) * 0.2,
      y: 0.3 + t * 1.2,
      z: 4.2 + t * 2.3,
      lookY: 0.1 + t * 0.4,
    };
  }

  const t = (progress - ACT2_END) / (1 - ACT2_END);
  return {
    x: 0,
    y: 1.5 - t * 1.0,
    z: 6.5 - t * 1.5,
    lookY: 0.5 - t * 0.3,
  };
};
