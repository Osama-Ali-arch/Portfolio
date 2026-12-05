import { renderToString } from "react-dom/server";
import App from "./App";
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
  const pageTitle = journey ? `${journey.heading} | Osama Ali` : page.title;
  const pageDescription = journey?.intro ?? page.description;
  const title = escape(pageTitle);
  const description = escape(pageDescription);
  const person = {
    "@type": "Person",
    "@id": siteOrigin + "/#person",
    name: "Muhammad Usama Ali",
    alternateName: "Osama Ali",
    jobTitle: ["Associate Software Engineer (MERN)", "AI/ML Trainee"],
    homeLocation: { "@type": "City", name: "Lahore, Pakistan" },
    url: siteOrigin + "/",
    sameAs: ["https://github.com/Osama-Ali-arch", linkedInUrl],
  };
  const structured = safeJson({
    "@context": "https://schema.org",
    "@type": path === "/" ? "ProfilePage" : "WebPage",
    name: pageTitle,
    description: pageDescription,
    url,
    ...(path === "/" ? { mainEntity: person } : { about: person }),
  });
  const head = `<title>${title}</title>
    <meta name="description" content="${description}" />
    <link rel="canonical" href="${url}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Osama Ali Portfolio" />
    <meta property="og:locale" content="en_PK" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:image" content="${siteOrigin}/studio-social.jpg" />
    <meta property="og:image:alt" content="Osama Ali software engineering portfolio" />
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
