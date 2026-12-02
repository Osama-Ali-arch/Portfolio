import { connectDB } from "../config/db.js";
import { Profile } from "../model/Profile.model.js";
import { Project } from "../model/Projects.model.js";
import { Skill } from "../model/Skills.model.js";
import { Service } from "../model/Service.model.js";
import { SocialIcon } from "../model/SocialIcons.model.js";
import mongoose from "mongoose";

const seed = async (): Promise<void> => {
  await connectDB();

  await Promise.all([
    Profile.deleteMany({}),
    Project.deleteMany({}),
    Skill.deleteMany({}),
    Service.deleteMany({}),
    SocialIcon.deleteMany({}),
  ]);

  await Profile.create({
    name: "Osama Ali",
    designation: "Full Stack Developer, Product Engineer",
    bio: "I help founders and teams ship polished digital products — from cinematic frontends to reliable APIs and admin systems. Available for focused project work and ongoing partnership.",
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

  await Service.insertMany([
    {
      title: "Full-Stack Web Apps",
      description: "End-to-end product builds — React frontends, Node APIs, and production-ready deployment.",
      icon: "layers",
      order: 1,
      featured: true,
    },
    {
      title: "Product Frontends",
      description: "Cinematic, responsive interfaces with motion, clear hierarchy, and conversion-focused UX.",
      icon: "layout",
      order: 2,
      featured: true,
    },
    {
      title: "APIs & Admin Panels",
      description: "Secure backends, dashboards, and content systems so you can manage the product yourself.",
      icon: "server",
      order: 3,
      featured: false,
    },
    {
      title: "Performance & SEO",
      description: "Faster loads, cleaner metadata, and technical foundations that help your site get found.",
      icon: "zap",
      order: 4,
      featured: false,
    },
    {
      title: "Ongoing Support",
      description: "Retainer-style maintenance, iterations, and feature work after launch.",
      icon: "life-buoy",
      order: 5,
      featured: false,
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
