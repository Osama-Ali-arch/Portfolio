import { connectDB } from "../config/db.js";
import { Profile } from "../model/Profile.model.js";
import { Project } from "../model/Projects.model.js";
import { Skill } from "../model/Skills.model.js";
import { Academia } from "../model/Academia.model.js";
import { SocialIcon } from "../model/SocialIcons.model.js";
import mongoose from "mongoose";

const seed = async (): Promise<void> => {
  await connectDB();

  await Promise.all([
    Profile.deleteMany({}),
    Project.deleteMany({}),
    Skill.deleteMany({}),
    Academia.deleteMany({}),
    SocialIcon.deleteMany({}),
  ]);

  await Profile.create({
    name: "Osama Haryal",
    designation: "Full Stack Developer",
    bio: "Passionate developer crafting immersive web experiences with modern technologies. I build scalable backends and cinematic frontends that tell stories through code.",
    profileImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop",
    email: "osama@example.com",
    phone: "+92 300 0000000",
    location: "Pakistan",
    resumeUrl: "",
  });

  await Project.insertMany([
    {
      title: "Neon Portfolio",
      description: "A cinematic portfolio with WebGL scroll animations and admin-managed content.",
      thumbnail: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&h=600&fit=crop",
      technologies: ["React", "Three.js", "Node.js", "MongoDB"],
      githubUrl: "https://github.com",
      liveUrl: "https://example.com",
      featured: true,
      images: [],
    },
    {
      title: "E-Commerce Platform",
      description: "Full-stack online store with payment integration and admin dashboard.",
      thumbnail: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=600&fit=crop",
      technologies: ["Next.js", "Stripe", "PostgreSQL"],
      githubUrl: "https://github.com",
      featured: true,
      images: [],
    },
    {
      title: "Task Manager App",
      description: "Real-time collaborative task management with drag-and-drop boards.",
      thumbnail: "https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=800&h=600&fit=crop",
      technologies: ["React", "Socket.io", "Express"],
      githubUrl: "https://github.com",
      featured: false,
      images: [],
    },
  ]);

  await Skill.insertMany([
    { name: "React", level: 90, category: "Frontend", icon: "react" },
    { name: "TypeScript", level: 88, category: "Frontend", icon: "typescript" },
    { name: "Node.js", level: 85, category: "Backend", icon: "nodejs" },
    { name: "MongoDB", level: 80, category: "Backend", icon: "mongodb" },
    { name: "Three.js", level: 75, category: "Creative", icon: "threejs" },
    { name: "GSAP", level: 82, category: "Creative", icon: "gsap" },
  ]);

  await Academia.insertMany([
    {
      instituteName: "University of Engineering",
      degree: "Bachelor of Science",
      fieldOfStudy: "Computer Science",
      startYear: 2018,
      endYear: 2022,
      grade: "3.8 GPA",
      description: "Focused on software engineering and web technologies.",
    },
    {
      instituteName: "Tech Bootcamp",
      degree: "Certificate",
      fieldOfStudy: "Full Stack Development",
      startYear: 2022,
      endYear: 2022,
      description: "Intensive program covering MERN stack and DevOps basics.",
    },
  ]);

  await SocialIcon.insertMany([
    { platform: "GitHub", url: "https://github.com", icon: "github" },
    { platform: "LinkedIn", url: "https://linkedin.com", icon: "linkedin" },
    { platform: "Twitter", url: "https://twitter.com", icon: "twitter" },
    { platform: "Email", url: "mailto:osama@example.com", icon: "mail" },
  ]);

  console.log("Database seeded successfully");
  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
