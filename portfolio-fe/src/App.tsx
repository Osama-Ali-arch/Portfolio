import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "./components/ThemeProvider";
import { ScrollProvider } from "./scroll/ScrollProvider";
// import { ScrollOrchestrator } from "./scroll/ScrollOrchestrator";
// import { WebGLCanvas } from "./canvas/WebGLCanvas";
import { GrainOverlay } from "./components/GrainOverlay";
// import { FloatingCodeLayer } from "./components/FloatingCodeLayer";
import { Navbar } from "./components/Navbar";
import { LoadingState } from "./components/LoadingState";
import { ErrorState } from "./components/ErrorState";
import { usePortfolioData } from "./hooks/usePortfolioData";
import { useAnalytics } from "./analytics/useAnalytics";
import { HeroScene } from "./sections/HeroScene";
import { AboutScene } from "./sections/AboutScene";
import { SkillsScene } from "./sections/SkillsScene";
import { ProjectsGallery } from "./sections/ProjectsGallery";
import { EducationScene } from "./sections/EducationScene";
import { ContactScene } from "./sections/ContactScene";
import { Footer } from "./sections/Footer";
import "./App.css";

const queryClient = new QueryClient();

const PortfolioContent = () => {
  const { data, isLoading, isError, refetch } = usePortfolioData();
  useAnalytics();
  // const ready = !isLoading && !isError;

  if (isLoading) return <LoadingState />;
  if (isError) return <ErrorState onRetry={() => refetch()} />;

  return (
    <>
      {/* 3-act scroll + 3D animation disabled for performance */}
      {/* <ScrollOrchestrator ready={ready} /> */}
      {/* <WebGLCanvas /> */}
      {/* <FloatingCodeLayer /> */}
      <GrainOverlay />
      <Navbar resumeUrl={data?.profile?.resumeUrl} />
      <main>
        <HeroScene profile={data?.profile ?? null} />
        <AboutScene profile={data?.profile ?? null} />
        <SkillsScene skills={data?.skills ?? []} />
        <ProjectsGallery projects={data?.projects ?? []} />
        <EducationScene academia={data?.academia ?? []} />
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
