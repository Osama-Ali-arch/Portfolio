export const siteOrigin = "https://osama-portfolio-eight.vercel.app";
export const linkedInUrl = "https://www.linkedin.com/in/usama-ali-b7b405352/";
export const resumeUrl = "https://drive.google.com/file/d/1ct2AjAc4fgxrGu_imCG1zJGdnKABrI03/view";

export const pages = {
  "/": {
    title: "Osama Ali (Muhammad Usama Ali) | MERN Developer in Lahore",
    description: "Portfolio of Muhammad Usama Ali, a Lahore-based MERN developer and AI/ML trainee at NETSOL Technologies. Explore React, Node.js, and full-stack case studies.",
    file: "index.html",
  },
  "/journey": {
    title: "Osama Ali’s Journey | Software Engineering and AI/ML",
    description: "Osama Ali’s journey from full-stack development to AI and machine learning, including VisionSense, a first-place university AI competition, and AI/ML training at NETSOL Technologies.",
    file: "journey.html",
  },
} as const;

export type PagePath = keyof typeof pages;

export function getPagePath(pathname: string): PagePath | undefined {
  const path = pathname.replace(/\.html$/, "").replace(/\/+$/, "") || "/";
  if (path === "/index" || path === "/portfolio") return "/";
  if (Object.hasOwn(pages, path)) return path as PagePath;
}
