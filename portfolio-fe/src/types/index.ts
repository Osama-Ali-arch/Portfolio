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

export interface PortfolioData {
  profile: Profile | null;
  projects: Project[];
  skills: Skill[];
  academia: Academia[];
  social: SocialIcon[];
}
