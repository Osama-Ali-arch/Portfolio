import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "./components/ThemeProvider";
import { ScrollProvider } from "./scroll/ScrollProvider";
import { GrainOverlay } from "./components/GrainOverlay";
import { Navbar } from "./components/Navbar";
import { LoadingState } from "./components/LoadingState";
import { ErrorState } from "./components/ErrorState";
import { usePortfolioData } from "./hooks/usePortfolioData";
import { useAnalytics } from "./analytics/useAnalytics";
import { HeroScene } from "./sections/HeroScene";
import { AboutScene } from "./sections/AboutScene";
import { ServicesScene } from "./sections/ServicesScene";
import { SkillsScene } from "./sections/SkillsScene";
import { ProjectsGallery } from "./sections/ProjectsGallery";
import { ContactScene } from "./sections/ContactScene";
import { Footer } from "./sections/Footer";
import "./App.css";

const queryClient = new QueryClient();

const PortfolioContent = () => {
  const { data, isLoading, isError, refetch } = usePortfolioData();
  useAnalytics();

  if (isLoading) return <LoadingState />;
  if (isError) return <ErrorState onRetry={() => refetch()} />;

  return (
    <>
      <GrainOverlay />
      <Navbar resumeUrl={data?.profile?.resumeUrl} />
      <main>
        <HeroScene profile={data?.profile ?? null} />
        <AboutScene profile={data?.profile ?? null} />
        <ServicesScene services={data?.services ?? []} />
        <ProjectsGallery projects={data?.projects ?? []} />
        <SkillsScene skills={data?.skills ?? []} />
        <ContactScene profile={data?.profile ?? null} social={data?.social ?? []} />
      </main>
      <Footer />
    </>
  );
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <ScrollProvider>
          <PortfolioContent />
        </ScrollProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
