import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { PortfolioPalette } from "./components/PortfolioPalette";
import { ThemeProvider } from "./components/ThemeProvider";
import { CustomCursor } from "./components/CustomCursor";
import { Navbar } from "./components/Navbar";
import { usePortfolioData } from "./hooks/usePortfolioData";
import { useAnalytics } from "./analytics/useAnalytics";
import { HeroScene } from "./sections/HeroScene";
import { ServicesScene } from "./sections/ServicesScene";
import { SkillsScene } from "./sections/SkillsScene";
import { ProjectsGallery } from "./sections/ProjectsGallery";
import { ContactScene } from "./sections/ContactScene";
import { Footer } from "./sections/Footer";
import { JourneyPage } from "./sections/JourneyPage";
import { getPortfolioProjects } from "./cv";
import { linkedInUrl, resumeUrl, type PagePath } from "./site";
import type { PortfolioData, Service, SocialIcon } from "./types";

const studioServices: Service[] = [
  { title: "Full-stack web apps", description: "Web apps built from interface through data and deployment.", icon: "layers", order: 0, featured: true },
  { title: "Interactive frontends", description: "Responsive React interfaces, motion, and 3D experiences for the web.", icon: "layout", order: 1, featured: false },
  { title: "APIs and admin systems", description: "APIs, dashboards, and tools for managing product content.", icon: "server", order: 2, featured: false },
];

const contactLinks: SocialIcon[] = [
  { platform: "GitHub", url: "https://github.com/Osama-Ali-arch" },
  { platform: "LinkedIn", url: linkedInUrl },
];

const PortfolioContent = ({ data }: { data: ReturnType<typeof usePortfolioData>["data"] }) => {
  const projects = getPortfolioProjects(data?.projects);
  const services = data?.services?.length ? data.services : studioServices;
  const social = data?.social?.length ? data.social : contactLinks;

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Navbar resumeUrl={data?.profile?.resumeUrl || resumeUrl} images={data?.settings} />
      <main id="main-content">
        <HeroScene profile={data?.profile ?? null} artwork={data?.settings?.heroArtwork} />
        <ProjectsGallery projects={projects} />
        <ServicesScene services={services} />
        <SkillsScene skills={data?.skills} />
        <ContactScene profile={data?.profile ?? null} social={social} />
      </main>
      <Footer />
    </>
  );
};

function PublishedSite({ path }: { path: PagePath }) {
  const { data } = usePortfolioData();
  return (
    <>
      <PortfolioPalette palette={data?.settings?.palette ?? "burgundy"} />
      <CustomCursor />
      {path === "/journey"
        ? <JourneyPage journey={data?.settings?.journey} resume={data?.profile?.resumeUrl || resumeUrl} images={data?.settings} />
        : <PortfolioContent data={data} />}
    </>
  );
}

export default function App({ path, initialData }: { path: PagePath; initialData?: PortfolioData }) {
  useAnalytics();
  const [queryClient] = useState(() => {
    const client = new QueryClient();
    if (initialData) client.setQueryData(["portfolio"], initialData);
    return client;
  });
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <PublishedSite path={path} />
      </ThemeProvider>
    </QueryClientProvider>
  );
}
