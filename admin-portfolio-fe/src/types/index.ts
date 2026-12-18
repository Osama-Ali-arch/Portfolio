
export type PortfolioPalette = "burgundy" | "maroon" | "plum" | "slate";

export interface JourneyContent {
  heading: string;
  intro: string;
  chapters: { date: string; title: string; body: string[] }[];
}

export interface SiteSettings {
  palette: PortfolioPalette;
  journey: JourneyContent;
  darkLogo?: string;
  lightLogo?: string;
  heroArtwork?: string;
}

export interface Profile {
  _id?: string;
  name: string;
  designation: string;
  heroEyebrow?: string;
  bio: string;
  profileImage: string;
  heroPortrait?: string;
  aboutPortrait?: string;
  email: string;
  phone?: string;
  location?: string;
  resumeUrl?: string;
}

export interface Project {
  _id?: string;
  title: string;
  description: string;
  thumbnail: string;
  technologies: string[];
  githubUrl?: string;
  liveUrl?: string;
  featured: boolean;
  images: string[];
}

export interface Skill {
  _id?: string;
  name: string;
  level?: number | null;
  category: string;
  icon?: string;
}

export interface Service {
  _id?: string;
  title: string;
  description: string;
  icon?: string;
  order: number;
  featured: boolean;
}

export interface SocialIcon {
  _id?: string;
  platform: string;
  url: string;
  icon?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface VisitClick {
  type: string;
  label: string;
  url?: string;
  at: string;
}

export type AdminSessionStatus = "active" | "logged-out" | "expired";

export interface AdminSession {
  _id: string;
  username: string;
  status: AdminSessionStatus;
  isCurrent: boolean;
  loggedInAt: string;
  lastSeenAt: string;
  loggedOutAt?: string;
  expiresAt: string;
  device: "mobile" | "tablet" | "desktop";
  deviceModel?: string;
  browser?: string;
  os?: string;
  ipAddress?: string;
  city?: string;
  region?: string;
  country?: string;
}

export interface AdminSessionsResponse {
  sessions: AdminSession[];
  total: number;
  pageSize: number;
}

export interface Visit {
  _id: string;
  sessionId: string;
  startedAt: string;
  endedAt?: string;
  durationSeconds: number;
  device: "mobile" | "tablet" | "desktop";
  deviceModel?: string;
  browser: string;
  os: string;
  screenSize: string;
  ipAddress?: string;
  country?: string;
  city?: string;
  region?: string;
  referrer?: string;
  referrerDomain: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  customRef?: string;
  landingUrl: string;
  pageViews: number;
  clicks: VisitClick[];
}

export interface AnalyticsSummary {
  totalVisits: number;
  visitsToday: number;
  avgDurationSeconds: number;
  topCountry: string;
  topReferrer: string;
  directPercent: number;
  referredPercent: number;
  recentVisits: Visit[];
}

export interface ReferralsData {
  byDomain: { domain: string; count: number }[];
  byUtmSource: { source: string; count: number }[];
  byCustomRef: { ref: string; count: number }[];
  directVsReferred: { direct: number; referred: number };
}

export interface VisitsResponse {
  visits: Visit[];
  pagination: { page: number; limit: number; total: number; pages: number };
}
