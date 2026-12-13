import { useEffect, useState } from "react";
import "./TypewriterText.css";

interface TypewriterTextProps {
  text: string;
  speed?: number;
  className?: string;
  startDelay?: number;
}

export const TypewriterText = ({
  text,
  speed = 70,
  className = "",
  startDelay = 0,
}: TypewriterTextProps) => {
  const [displayed, setDisplayed] = useState("");
  const [ready, setReady] = useState(startDelay === 0);
  const [reduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    if (reduced) return;
    const timer = setTimeout(() => setReady(true), startDelay);
    return () => clearTimeout(timer);
  }, [reduced, startDelay]);

  useEffect(() => {
    if (!ready || reduced) return;
    let i = 0;
    const timer = setInterval(() => {
      i += 1;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) clearInterval(timer);
    }, speed);

    return () => clearInterval(timer);
  }, [text, speed, ready, reduced]);

  return <span className={`typewriter ${className}`}>{reduced ? text : displayed}</span>;
};

const defaultRoles = ["Full Stack Developer"];

interface RoleTypewriterProps {
  roles: string[];
  paused?: boolean;
  reducedMotion?: boolean;
  typeSpeed?: number;
  deleteSpeed?: number;
  pauseMs?: number;
  className?: string;
  startDelay?: number;
}

export const RoleTypewriter = ({
  roles,
  paused = false,
  reducedMotion = false,
  typeSpeed = 65,
  deleteSpeed = 40,
  pauseMs = 2200,
  className = "",
  startDelay = 800,
}: RoleTypewriterProps) => {
  const [frame, setFrame] = useState<{ roleIndex: number; length: number; deleting: boolean } | null>(null);
  const safeRoles = roles.length > 0 ? roles : defaultRoles;
  const firstRole = safeRoles[0];
  const current = Array.from(safeRoles[frame?.roleIndex ?? 0] ?? firstRole);
  const characterCount = current.length;

  useEffect(() => {
    if (paused || reducedMotion) return;

    let next;
    let delay;
    if (!frame) {
      next = { roleIndex: 0, length: 0, deleting: false };
      delay = startDelay;
    } else if (frame.deleting) {
      next = frame.length > 0
        ? { ...frame, length: frame.length - 1 }
        : { roleIndex: (frame.roleIndex + 1) % safeRoles.length, length: 1, deleting: false };
      delay = frame.length > 0 ? deleteSpeed : typeSpeed;
    } else if (frame.length < characterCount) {
      next = { ...frame, length: frame.length + 1 };
      delay = typeSpeed;
    } else {
      if (safeRoles.length === 1) return;
      next = { ...frame, length: frame.length - 1, deleting: true };
      delay = pauseMs;
    }

    const timer = setTimeout(() => setFrame(next), delay);
    return () => clearTimeout(timer);
  }, [frame, paused, reducedMotion, characterCount, safeRoles.length, typeSpeed, deleteSpeed, pauseMs, startDelay]);

  const displayed = reducedMotion || !frame ? firstRole : current.slice(0, frame.length).join("");
  return <span className={`typewriter typewriter--role ${className}`}>{displayed}</span>;
};

// eslint-disable-next-line react-refresh/only-export-components -- Retain the original utility export for existing imports.
export const parseDesignations = (designation?: string): string[] => {
  if (!designation?.trim()) return ["Full Stack Developer"];
  const parts = designation.split(/[,|;]/).map((s) => s.trim()).filter(Boolean);
  return parts.length > 0 ? parts : ["Full Stack Developer"];
};
