export const siteOrigin = "https://osama-portfolio-eight.vercel.app";
export const linkedInUrl = "https://www.linkedin.com/in/usama-ali-b7b405352/";
export const resumeUrl = "https://drive.google.com/file/d/1ct2AjAc4fgxrGu_imCG1zJGdnKABrI03/view";

export const pages = {
  "/": {
    title: "Full Stack Developer & MERN Developer | Osama Ali",
    description:
      "Explore full-stack web projects by Osama Ali, an Associate Software Engineer working with React, Node.js, Express and MongoDB. See Next.js and TypeScript skills.",
    file: "index.html",
  },
  "/journey": {
    title: "Software Engineering Experience | Osama Ali",
    description:
      "Read about Osama Ali’s work as an Associate Software Engineer (ASE), including MERN stack development, REST APIs, authentication and AI/ML training.",
    file: "journey.html",
  },
} as const;

export type PagePath = keyof typeof pages;

export function getPagePath(pathname: string): PagePath | undefined {
  const path = pathname.replace(/\.html$/, "").replace(/\/+$/, "") || "/";
  if (path === "/index" || path === "/portfolio") return "/";
  if (Object.hasOwn(pages, path)) return path as PagePath;
}
