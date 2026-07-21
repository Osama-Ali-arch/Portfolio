export interface Profile {
  _id?: string;
  name: string;
  designation: string;
  bio: string;
  profileImage: string;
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
  level: number;
  category: string;
  icon?: string;
}

export interface Academia {
  _id?: string;
  instituteName: string;
  degree: string;
  fieldOfStudy: string;
  startYear: number;
  endYear?: number;
  grade?: string;
  description?: string;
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

export interface Visit {
  _id: string;
  sessionId: string;
  startedAt: string;
  endedAt?: string;
  durationSeconds: number;
  device: "mobile" | "tablet" | "desktop";
  browser: string;
  os: string;
  screenSize: string;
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
