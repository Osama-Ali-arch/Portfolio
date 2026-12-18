import { z } from "zod";

export const linkUrlSchema = z.string().refine(
  (val) => val.startsWith("mailto:") || /^https?:\/\//.test(val),
  { message: "URL must start with https:// or mailto:" }
);

export const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
  deviceModel: z.string().trim().min(1).max(80).optional(),
  iPad: z.boolean().optional(),
});

export const adminSessionsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(100000).default(1),
  status: z.enum(["active", "logged-out", "expired"]).optional(),
});

/** Empty, legacy local upload path, or absolute https URL (Cloudinary). */
export const uploadedImageSchema = z.string().trim().refine(
  (val) =>
    val === "" ||
    /^\/uploads\/[\w.-]+$/.test(val) ||
    /^https?:\/\/.+/i.test(val),
  { message: "Invalid image URL" }
);

export const profileSchema = z.object({
  name: z.string().min(1),
  heroEyebrow: z.string().trim().min(1).optional(),
  designation: z.string().trim().regex(/[^,;|\s]/, "Enter at least one designation"),
  bio: z.string().min(1),
  profileImage: z.string().optional(),
  heroPortrait: uploadedImageSchema.optional(),
  aboutPortrait: uploadedImageSchema.optional(),
  email: z.string().email(),
  phone: z.string().optional(),
  location: z.string().optional(),
  resumeUrl: z.string().optional(),
});

export const projectSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  thumbnail: z.string().optional(),
  technologies: z.array(z.string()).default([]),
  githubUrl: z.string().optional(),
  liveUrl: z.string().optional(),
  featured: z.boolean().default(false),
  images: z.array(z.string()).default([]),
});

export const skillSchema = z.object({
  name: z.string().min(1),
  level: z.number().min(0).max(100).nullish(),
  category: z.string().min(1),
  icon: z.string().optional(),
});

export const serviceSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  icon: z.string().optional(),
  order: z.number().int().default(0),
  featured: z.boolean().default(false),
});

export const academiaSchema = z.object({
  instituteName: z.string().min(1),
  degree: z.string().min(1),
  fieldOfStudy: z.string().min(1),
  startYear: z.number().int(),
  endYear: z.number().int().optional(),
  grade: z.string().optional(),
  description: z.string().optional(),
});

export const socialSchema = z.object({
  platform: z.string().min(1),
  url: linkUrlSchema,
  icon: z.string().optional(),
});

const deviceTypeSchema = z.enum(["mobile", "tablet", "desktop"]);

export const analyticsSessionSchema = z.object({
  sessionId: z.string().uuid(),
  device: deviceTypeSchema,
  deviceModel: z.string().trim().min(1).max(80).optional(),
  locationHint: z.object({
    city: z.string().trim().min(1).max(120),
    countryCode: z.string().trim().regex(/^[A-Z]{2}$/),
  }).optional(),
  browser: z.string().min(1),
  os: z.string().min(1),
  screenSize: z.string().min(1),
  userAgent: z.string().min(1),
  referrer: z.string().optional().nullable(),
  utmSource: z.string().optional().nullable(),
  utmMedium: z.string().optional().nullable(),
  utmCampaign: z.string().optional().nullable(),
  customRef: z.string().optional().nullable(),
  landingUrl: z.string().min(1),
});

export const analyticsEventsSchema = z.object({
  sessionId: z.string().uuid(),
  clicks: z.array(
    z.object({
      type: z.string().min(1),
      label: z.string().min(1),
      url: z.string().optional(),
      at: z.string().datetime().optional(),
    })
  ),
});

export const analyticsSessionUpdateSchema = z.object({
  durationSeconds: z.number().min(0),
  pageViews: z.number().min(1).optional(),
});
