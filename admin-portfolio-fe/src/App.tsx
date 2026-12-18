import { lazy, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ConfigProvider, App as AntApp } from "antd";
import { AdminLayout } from "./layouts/AdminLayout";
import { ProtectedRoute } from "./routes/ProtectedRoute";
import { Login } from "./pages/Login";
import { getAdminTheme, type AdminAppearance } from "./styles/admin-theme";

const Dashboard = lazy(() => import("./pages/Dashboard").then(({ Dashboard }) => ({ default: Dashboard })));
const SiteSettings = lazy(() => import("./pages/SiteSettings").then(({ SiteSettings }) => ({ default: SiteSettings })));
const SearchConsole = lazy(() => import("./pages/SearchConsole").then(({ SearchConsole }) => ({ default: SearchConsole })));
const Analytics = lazy(() => import("./pages/Analytics").then(({ Analytics }) => ({ default: Analytics })));
const LoginSessions = lazy(() => import("./pages/LoginSessions").then(({ LoginSessions }) => ({ default: LoginSessions })));
const Profile = lazy(() => import("./pages/Profile").then(({ Profile }) => ({ default: Profile })));
const Projects = lazy(() => import("./pages/Projects").then(({ Projects }) => ({ default: Projects })));
const Skills = lazy(() => import("./pages/Skills").then(({ Skills }) => ({ default: Skills })));
const ServicesPage = lazy(() => import("./pages/Services").then(({ ServicesPage }) => ({ default: ServicesPage })));
const Social = lazy(() => import("./pages/Social").then(({ Social }) => ({ default: Social })));

const queryClient = new QueryClient();

function App() {
  const [appearance, setAppearance] = useState<AdminAppearance>(() =>
    document.documentElement.dataset.adminTheme === "dark" ? "dark" : "light",
  );
  const toggleAppearance = () => {
    const next = appearance === "dark" ? "light" : "dark";
    document.documentElement.dataset.adminTheme = next;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next === "dark" ? "#22171d" : "#f8f3f1");
    try { localStorage.setItem("admin-appearance", next); } catch { /* Apply for this visit. */ }
    setAppearance(next);
  };

  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider theme={getAdminTheme(appearance)}>
        <AntApp>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route
                element={
                  <ProtectedRoute>
                    <AdminLayout appearance={appearance} toggleAppearance={toggleAppearance} />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Dashboard />} />
                <Route path="analytics" element={<Analytics />} />
                <Route path="login-sessions" element={<LoginSessions />} />
                <Route path="search-console" element={<SearchConsole />} />
                <Route path="profile" element={<Profile />} />
                <Route path="projects" element={<Projects />} />
                <Route path="skills" element={<Skills />} />
                <Route path="services" element={<ServicesPage />} />
                <Route path="social" element={<Social />} />
                <Route path="site-settings" element={<SiteSettings />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AntApp>
      </ConfigProvider>
    </QueryClientProvider>
  );
}

export default App;
