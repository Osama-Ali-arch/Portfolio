import { useState, useEffect, useRef } from "react";
import { Moon, Sun, Menu, X } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { useScroll } from "../scroll/ScrollProvider";
import { ResumeButton } from "./ResumeButton";
import "./Navbar.css";

const links = [
  { label: "About", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Work", href: "#projects" },
  { label: "Skills", href: "#skills" },
  { label: "Contact", href: "#contact" },
];

const TOP_ZONE = 80;
const HIDE_AFTER = 80;

interface NavbarProps {
  resumeUrl?: string;
}

export const Navbar = ({ resumeUrl }: NavbarProps) => {
  const { theme, toggleTheme } = useTheme();
  const { scrollTo } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const lastY = useRef(0);
  const mouseAtTop = useRef(false);
  const menuOpenRef = useRef(false);

  useEffect(() => {
    menuOpenRef.current = menuOpen;
    if (menuOpen) setHidden(false);
  }, [menuOpen]);

  useEffect(() => {
    lastY.current = window.scrollY;

    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 50);

      const delta = y - lastY.current;
      if (Math.abs(delta) < 6) return;
      lastY.current = y;

      if (menuOpenRef.current || mouseAtTop.current || y < HIDE_AFTER) {
        setHidden(false);
        return;
      }

      setHidden(delta > 0);
    };

    const onMouseMove = (e: MouseEvent) => {
      const atTop = e.clientY <= TOP_ZONE;
      mouseAtTop.current = atTop;
      if (atTop) setHidden(false);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("mousemove", onMouseMove);
    };
  }, []);

  const handleNav = (href: string) => {
    scrollTo(href);
    setMenuOpen(false);
  };

  return (
    <nav
      className={[
        "navbar",
        scrolled ? "navbar--scrolled" : "",
        hidden ? "navbar--hidden" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="navbar__inner container">
        <button
          className="navbar__logo"
          onClick={() => handleNav("#hero")}
          aria-label="Osama Developer — Home"
        >
          <img
            className="navbar__logo-img"
            src="/Osama.png"
            alt="Osama Developer"
            width={160}
            height={160}
          />
        </button>

        <div className={`navbar__links ${menuOpen ? "navbar__links--open" : ""}`}>
          {links.map((l) => (
            <button key={l.href} className="navbar__link" onClick={() => handleNav(l.href)}>
              {l.label}
            </button>
          ))}
        </div>

        <div className="navbar__actions">
          <ResumeButton url={resumeUrl} variant="compact" />
          <button className="navbar__theme-btn" onClick={toggleTheme} aria-label="Toggle theme">
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            className="navbar__menu-btn"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Menu"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </nav>
  );
};
