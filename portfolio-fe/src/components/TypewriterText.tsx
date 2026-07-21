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

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setDisplayed(text);
      setReady(true);
      return;
    }
    if (startDelay === 0) {
      setReady(true);
      return;
    }
    const t = setTimeout(() => setReady(true), startDelay);
    return () => clearTimeout(t);
  }, [text, startDelay]);

  useEffect(() => {
    if (!ready) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setDisplayed(text);
      return;
    }

    setDisplayed("");
    let i = 0;
    const timer = setInterval(() => {
      i += 1;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) clearInterval(timer);
    }, speed);

    return () => clearInterval(timer);
  }, [text, speed, ready]);

  return <span className={`typewriter ${className}`}>{displayed}</span>;
};

interface RoleTypewriterProps {
  roles: string[];
  typeSpeed?: number;
  deleteSpeed?: number;
  pauseMs?: number;
  className?: string;
  startDelay?: number;
}

export const RoleTypewriter = ({
  roles,
  typeSpeed = 65,
  deleteSpeed = 40,
  pauseMs = 2200,
  className = "",
  startDelay = 800,
}: RoleTypewriterProps) => {
  const [displayed, setDisplayed] = useState("");
  const [roleIndex, setRoleIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [ready, setReady] = useState(false);

  const safeRoles = roles.length > 0 ? roles : ["Full Stack Developer"];

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setDisplayed(safeRoles[0] ?? "");
      setReady(true);
      return;
    }
    const t = setTimeout(() => setReady(true), startDelay);
    return () => clearTimeout(t);
  }, [safeRoles, startDelay]);

  useEffect(() => {
    if (!ready) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    let timeout: ReturnType<typeof setTimeout>;
    const current = safeRoles[roleIndex] ?? "";

    if (!deleting && displayed.length < current.length) {
      timeout = setTimeout(() => {
        setDisplayed(current.slice(0, displayed.length + 1));
      }, typeSpeed);
    } else if (!deleting && displayed.length === current.length) {
      timeout = setTimeout(() => {
        if (safeRoles.length > 1) setDeleting(true);
      }, pauseMs);
    } else if (deleting && displayed.length > 0) {
      timeout = setTimeout(() => {
        setDisplayed(displayed.slice(0, -1));
      }, deleteSpeed);
    } else if (deleting && displayed.length === 0) {
      setDeleting(false);
      setRoleIndex((prev) => (prev + 1) % safeRoles.length);
    }

    return () => clearTimeout(timeout);
  }, [displayed, deleting, roleIndex, safeRoles, typeSpeed, deleteSpeed, pauseMs, ready]);

  return <span className={`typewriter typewriter--role ${className}`}>{displayed}</span>;
};

export const parseDesignations = (designation?: string): string[] => {
  if (!designation?.trim()) return ["Full Stack Developer"];
  const parts = designation.split(/[,|;]/).map((s) => s.trim()).filter(Boolean);
  return parts.length > 0 ? parts : ["Full Stack Developer"];
};
