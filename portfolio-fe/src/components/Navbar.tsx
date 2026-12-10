import { useState } from "react";
import { Moon, Sun, Menu, X } from "lucide-react";
import { useTheme } from "./themeContext";
import { ResumeButton } from "./ResumeButton";
import { resolveUrl } from "../api/client";
import type { SiteImages } from "../types";

const links = [
  { label: "About", href: "#about" },
  { label: "Work", href: "#projects" },
  { label: "Services", href: "#services" },
  { label: "Journey", href: "/journey" },
  { label: "Contact", href: "#contact" },
];

export const Navbar = ({ resumeUrl, journey = false, images }: { resumeUrl?: string; journey?: boolean; images?: SiteImages | null }) => {
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const defaultLogo = theme === "dark" ? "/favicon.svg?v=12" : "/favicon-light.svg?v=12";
  const logo = resolveUrl((theme === "dark" ? images?.darkLogo : images?.lightLogo) ?? "") || defaultLogo;

  return (
    <nav className="navbar" aria-label="Main" onKeyDown={(event) => {
      if (event.key === "Escape" && menuOpen) {
        setMenuOpen(false);
        document.getElementById("nav-toggle")?.focus();
      }
    }}>
      <div className="navbar__inner container">
        <a className="navbar__logo" href="/" aria-label="Osama Ali home" onClick={() => setMenuOpen(false)}>
          <img key={theme} src={logo} width={44} height={44} alt="" onError={({ currentTarget }) => {
            if (currentTarget.getAttribute("src") !== defaultLogo) currentTarget.src = defaultLogo;
          }} />
        </a>
        <div id="main-nav-links" className={menuOpen ? "navbar__links navbar__links--open" : "navbar__links"}>
          {links.map(({ label, href }) => <a key={href} className="navbar__link" href={journey && href.startsWith("#") ? "/" + href : href} aria-current={journey && href === "/journey" ? "page" : undefined} onClick={() => setMenuOpen(false)}>{label}</a>)}
        </div>
        <div className="navbar__actions">
          <ResumeButton url={resumeUrl} variant="compact" />
          <button className="navbar__theme-btn" type="button" onClick={toggleTheme} aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}>
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button id="nav-toggle" className="navbar__menu-btn" type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} aria-controls="main-nav-links">
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </nav>
  );
};
