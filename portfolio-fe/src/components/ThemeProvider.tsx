import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { ThemeContext, type Theme } from "./themeContext";

const themeChange = "portfolio-themechange";
const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function getTheme(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function subscribeTheme(update: () => void) {
  window.addEventListener(themeChange, update);
  return () => window.removeEventListener(themeChange, update);
}

function subscribeMotion(update: () => void) {
  const media = window.matchMedia(reducedMotionQuery);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}

function toggleTheme() {
  const theme = getTheme() === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // Keep the selected theme for this visit.
  }
  window.dispatchEvent(new Event(themeChange));
}

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const theme = useSyncExternalStore<Theme>(subscribeTheme, getTheme, () => "dark");
  const reducedMotion = useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => false,
  );

  useEffect(() => {
    const background = getComputedStyle(document.documentElement).getPropertyValue("--bg-deep").trim();
    if (background) document.querySelector('meta[name="theme-color"]')?.setAttribute("content", background);
    const favicon = document.querySelector<HTMLLinkElement>("link[data-portfolio-icon]");
    const iconPath = favicon?.dataset[theme];
    if (favicon && iconPath) favicon.setAttribute("href", iconPath);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, reducedMotion }}>
      {children}
    </ThemeContext.Provider>
  );
};
