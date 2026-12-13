import { renderToString } from "react-dom/server";
import App from "./App";
import { cvProfile, getPortfolioProjects } from "./cv";
import { linkedInUrl, pages, siteOrigin, type PagePath } from "./site";
import type { PortfolioData } from "./types";

export { pages };

const escape = (value: string) => value.replace(/[&<>"]/g, (character) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
})[character] ?? character);

const safeJson = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");

export function renderDocument(template: string, path: PagePath, initialData?: PortfolioData) {
  const page = pages[path];
  const url = siteOrigin + path;
  const journey = path === "/journey" ? initialData?.settings?.journey : undefined;
  const pageTitle = journey?.heading ? `${journey.heading} | Software Engineering Experience` : page.title;
  const pageDescription = journey?.intro ?? page.description;
  const title = escape(pageTitle);
  const description = escape(pageDescription);
  const projects = path === "/" ? getPortfolioProjects(initialData?.projects) : [];
  const personId = siteOrigin + "/#person";

  const person = {
    "@type": "Person",
    "@id": personId,
    name: cvProfile.name,
    alternateName: ["Osama Ali", "Usama Ali"],
    jobTitle: [
      "Associate Software Engineer (MERN)",
      "Full Stack Developer",
      "MERN Stack Developer",
      "AI/ML Trainee",
    ],
    description: initialData?.profile?.bio || cvProfile.bio,
    homeLocation: { "@type": "City", name: cvProfile.location },
    url: siteOrigin + "/",
    image: siteOrigin + "/studio-social.jpg",
    sameAs: ["https://github.com/Osama-Ali-arch", linkedInUrl],
    knowsAbout: [
      "MERN stack",
      "Full stack development",
      "React",
      "Next.js",
      "Node.js",
      "Express",
      "MongoDB",
      "TypeScript",
      "JavaScript",
      "Software engineering",
      "AI and machine learning",
      "Web applications",
    ],
  };

  const projectList = {
    "@type": "ItemList",
    "@id": siteOrigin + "/#projects",
    name: "Osama Ali portfolio projects",
    itemListOrder: "https://schema.org/ItemListOrderAscending",
    numberOfItems: projects.length,
    itemListElement: projects.map((project, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "CreativeWork",
        name: project.title,
        description: project.description,
        ...(project.liveUrl && /^https?:\/\//i.test(project.liveUrl) ? { url: project.liveUrl } : {}),
        ...(project.technologies?.length ? { keywords: project.technologies.join(", ") } : {}),
        contributor: { "@id": personId },
      },
    })),
  };

  const website = {
    "@type": "WebSite",
    "@id": siteOrigin + "/#website",
    name: "Osama Ali Portfolio",
    alternateName: "Muhammad Usama Ali Portfolio",
    url: siteOrigin + "/",
    description: pages["/"].description,
    inLanguage: "en",
    publisher: { "@id": personId },
  };

  const structured = safeJson({
    "@context": "https://schema.org",
    "@graph": [
      website,
      {
        "@type": path === "/" ? "ProfilePage" : "WebPage",
        "@id": url + "#webpage",
        name: pageTitle,
        description: pageDescription,
        url,
        isPartOf: { "@id": siteOrigin + "/#website" },
        about: { "@id": personId },
        ...(path === "/" ? { mainEntity: { "@id": personId } } : {}),
      },
      person,
      ...(path === "/" && projects.length ? [projectList] : []),
    ],
  });

  const head = `<title>${title}</title>
    <meta name="description" content="${description}" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <link rel="canonical" href="${url}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Osama Ali Portfolio" />
    <meta property="og:locale" content="en_PK" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${siteOrigin}/studio-social.jpg" />
    <meta property="og:image:alt" content="Osama Ali — Associate Software Engineer (MERN) portfolio" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${description}" />
    <script type="application/ld+json">${structured}</script>`;
  const body = renderToString(<App path={path} initialData={initialData} />);
  const palette = initialData?.settings?.palette;
  const document = palette && ["maroon", "plum", "slate"].includes(palette)
    ? template.replace('<html lang="en">', `<html lang="en" data-palette="${palette}">`)
    : template;
  const snapshot = initialData ? `<script type="application/json" id="portfolio-snapshot">${safeJson(initialData)}</script>` : "";
  return document
    .replace("<!--portfolio-head-->", () => head)
    .replace("<!--portfolio-content-->", () => body)
    .replace("<!--portfolio-data-->", () => snapshot);
}
