import { API_BASE_URL } from "../api/client";

const SESSION_KEY = "portfolio_session_id";
const SESSION_START_KEY = "portfolio_session_start";

export type TrackClick = {
  type: string;
  label: string;
  url?: string;
};

const getSessionId = (): string => {
  let id = sessionStorage.getItem(SESSION_KEY);
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem(SESSION_KEY, id);
    sessionStorage.setItem(SESSION_START_KEY, String(Date.now()));
  }
  return id;
};

const getDeviceType = (): "mobile" | "tablet" | "desktop" => {
  const w = window.innerWidth;
  if (w < 768) return "mobile";
  if (w < 1024) return "tablet";
  return "desktop";
};

const parseBrowser = (): string => {
  const ua = navigator.userAgent;
  if (ua.includes("Firefox")) return "Firefox";
  if (ua.includes("Edg")) return "Edge";
  if (ua.includes("Chrome")) return "Chrome";
  if (ua.includes("Safari")) return "Safari";
  return "Other";
};

const parseOs = (): string => {
  const ua = navigator.userAgent;
  if (ua.includes("Windows")) return "Windows";
  if (ua.includes("Mac")) return "macOS";
  if (ua.includes("Android")) return "Android";
  if (ua.includes("iPhone") || ua.includes("iPad")) return "iOS";
  if (ua.includes("Linux")) return "Linux";
  return "Other";
};

const getDurationSeconds = (): number => {
  const start = Number(sessionStorage.getItem(SESSION_START_KEY) || Date.now());
  return Math.round((Date.now() - start) / 1000);
};

const pendingClicks: TrackClick[] = [];

export const initAnalytics = async () => {
  const sessionId = getSessionId();
  const params = new URLSearchParams(window.location.search);

  try {
    await fetch(`${API_BASE_URL}/analytics/session`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId,
        device: getDeviceType(),
        browser: parseBrowser(),
        os: parseOs(),
        screenSize: `${window.screen.width}x${window.screen.height}`,
        userAgent: navigator.userAgent,
        referrer: document.referrer || null,
        utmSource: params.get("utm_source"),
        utmMedium: params.get("utm_medium"),
        utmCampaign: params.get("utm_campaign"),
        customRef: params.get("ref"),
        landingUrl: window.location.href,
      }),
      keepalive: true,
    });
  } catch {
    // silent — analytics should not break the site
  }
};

export const trackClick = (click: TrackClick) => {
  pendingClicks.push(click);
  flushClicks();
};

const flushClicks = async () => {
  if (pendingClicks.length === 0) return;
  const sessionId = getSessionId();
  const batch = pendingClicks.splice(0, pendingClicks.length);

  try {
    await fetch(`${API_BASE_URL}/analytics/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, clicks: batch }),
      keepalive: true,
    });
  } catch {
    pendingClicks.unshift(...batch);
  }
};

export const endSession = () => {
  const sessionId = getSessionId();
  fetch(`${API_BASE_URL}/analytics/session/${sessionId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ durationSeconds: getDurationSeconds() }),
    keepalive: true,
  }).catch(() => {});
};

export const setupClickTracking = () => {
  document.addEventListener("click", (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-track]");
    if (!el) return;

    const raw = el.dataset.track ?? "";
    const [type, ...rest] = raw.split(":");
    const label = rest.join(":") || type;
    const url = el instanceof HTMLAnchorElement ? el.href : undefined;

    trackClick({ type: type ?? "click", label, url });
  });
};

export const setupSessionEnd = () => {
  const onEnd = () => {
    flushClicks();
    endSession();
  };

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") onEnd();
  });
  window.addEventListener("pagehide", onEnd);
};
