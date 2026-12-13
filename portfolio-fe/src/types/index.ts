
export type PortfolioPalette = "burgundy" | "maroon" | "plum" | "slate";

export interface JourneyContent {
  heading: string;
  intro: string;
  chapters: { date: string; title: string; body: string[] }[];
}

export interface SiteImages {
  darkLogo?: string;
  lightLogo?: string;
  heroArtwork?: string;
}

export interface SiteSettings extends SiteImages {
  palette: PortfolioPalette;
  journey: JourneyContent;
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
  company?: { name: string; url: string };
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

export interface PortfolioData {
  profile: Profile | null;
  projects: Project[];
  skills: Skill[];
  services: Service[];
  social: SocialIcon[];
  settings?: Partial<SiteSettings> | null;
}
