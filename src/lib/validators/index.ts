import { z } from "zod";

export const skillSchema = z.object({
  name: z.string().min(1, "Name is required").max(200),
  description: z.string().max(2000).nullable().optional(),
  categoryId: z.string().min(1, "Category is required"),
  progress: z.coerce.number().int().min(0).max(100).default(0),
  confidence: z.coerce.number().int().min(0).max(100).default(0),
  status: z
    .enum(["not_started", "in_progress", "learned", "mastered"])
    .default("not_started"),
  priority: z.enum(["low", "medium", "high", "critical"]).default("medium"),
  notes: z.string().max(5000).nullable().optional(),
  targetDate: z.coerce.date().nullable().optional(),
});

export type SkillInput = z.infer<typeof skillSchema>;

export const courseSchema = z.object({
  title: z.string().min(1, "Title is required").max(300),
  provider: z.string().max(200).nullable().optional(),
  url: z.string().url("Must be a valid URL").nullable().optional().or(z.literal("")),
  category: z.string().max(100).nullable().optional(),
  phase: z.string().max(200).nullable().optional(),
  languageFocus: z.string().max(200).nullable().optional(),
  difficulty: z
    .enum(["beginner", "intermediate", "advanced", "expert"])
    .default("beginner"),
  status: z
    .enum(["not_started", "in_progress", "completed", "dropped"])
    .default("not_started"),
  progress: z.coerce.number().int().min(0).max(100).default(0),
  startDate: z.coerce.date().nullable().optional(),
  targetDate: z.coerce.date().nullable().optional(),
  completionDate: z.coerce.date().nullable().optional(),
  estimatedHours: z.coerce.number().min(0).nullable().optional(),
  tags: z.string().max(500).nullable().optional(),
  notes: z.string().max(5000).nullable().optional(),
  certificateUrl: z.string().url().nullable().optional().or(z.literal("")),
});

export type CourseInput = z.infer<typeof courseSchema>;

export const certificationSchema = z.object({
  name: z.string().min(1, "Name is required").max(300),
  provider: z.string().max(200).nullable().optional(),
  level: z.string().max(100).nullable().optional(),
  pathGroup: z.string().max(100).nullable().optional(),
  pathOrder: z.coerce.number().int().min(0).max(99).nullable().optional(),
  isPrimaryTarget: z.boolean().default(false),
  progress: z.coerce.number().int().min(0).max(100).default(0),
  targetDate: z.coerce.date().nullable().optional(),
  examDate: z.coerce.date().nullable().optional(),
  status: z
    .enum(["not_started", "planned", "studying", "scheduled", "passed", "failed", "expired"])
    .default("planned"),
  cost: z.coerce.number().min(0).nullable().optional(),
  expirationDate: z.coerce.date().nullable().optional(),
  renewalNeeded: z.boolean().default(false),
  notes: z.string().max(5000).nullable().optional(),
  studyResources: z.string().max(5000).nullable().optional(),
  practiceScore: z.coerce.number().int().min(0).max(100).nullable().optional(),
  proofUrl: z.string().url().nullable().optional().or(z.literal("")),
  skillIds: z.array(z.string()).optional(),
  courseIds: z.array(z.string()).optional(),
  projectIds: z.array(z.string()).optional(),
});

export type CertificationInput = z.infer<typeof certificationSchema>;

export const projectSchema = z.object({
  title: z.string().min(1, "Title is required").max(300),
  type: z.string().max(100).default("project"),
  description: z.string().max(5000).nullable().optional(),
  status: z
    .enum(["planned", "in_progress", "completed", "on_hold", "abandoned"])
    .default("planned"),
  startDate: z.coerce.date().nullable().optional(),
  completionDate: z.coerce.date().nullable().optional(),
  githubUrl: z.string().url().nullable().optional().or(z.literal("")),
  liveUrl: z.string().url().nullable().optional().or(z.literal("")),
  technologies: z.string().max(1000).nullable().optional(),
  lessonsLearned: z.string().max(5000).nullable().optional(),
  imageUrls: z.string().max(2000).nullable().optional(),
  notes: z.string().max(5000).nullable().optional(),
  completeness: z.coerce.number().int().min(0).max(100).default(0),
  skillIds: z.array(z.string()).optional(),
  courseIds: z.array(z.string()).optional(),
  certificationIds: z.array(z.string()).optional(),
});

export type ProjectInput = z.infer<typeof projectSchema>;

const importSkillSchema = z.object({
  name: z.string().min(1),
  categoryName: z.string().optional(),
  description: z.string().nullable().optional(),
  progress: z.coerce.number().int().min(0).max(100).optional(),
  confidence: z.coerce.number().int().min(0).max(100).optional(),
  status: z.string().optional(),
  priority: z.string().optional(),
  notes: z.string().nullable().optional(),
});

const importCourseSchema = z.object({
  title: z.string().min(1),
  provider: z.string().nullable().optional(),
  url: z.string().nullable().optional(),
  category: z.string().nullable().optional(),
  difficulty: z.string().optional(),
  status: z.string().optional(),
  progress: z.coerce.number().int().min(0).max(100).optional(),
  estimatedHours: z.coerce.number().min(0).nullable().optional(),
  notes: z.string().nullable().optional(),
});

const importCertificationSchema = z.object({
  name: z.string().min(1),
  provider: z.string().nullable().optional(),
  level: z.string().nullable().optional(),
  status: z.string().optional(),
  readiness: z.coerce.number().int().min(0).max(100).optional(),
  notes: z.string().nullable().optional(),
});

const importProjectSchema = z.object({
  title: z.string().min(1),
  type: z.string().optional(),
  description: z.string().nullable().optional(),
  status: z.string().optional(),
  completeness: z.coerce.number().int().min(0).max(100).optional(),
  githubUrl: z.string().nullable().optional(),
  liveUrl: z.string().nullable().optional(),
  technologies: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
});

const importSettingsSchema = z.object({
  displayName: z.string().optional(),
  email: z.string().email().nullable().optional(),
  githubUsername: z.string().nullable().optional(),
  weeklyGoalHours: z.coerce.number().min(0).optional(),
  theme: z.string().optional(),
});

export const importDataSchema = z.object({
  skills: z.array(importSkillSchema).optional(),
  courses: z.array(importCourseSchema).optional(),
  certifications: z.array(importCertificationSchema).optional(),
  projects: z.array(importProjectSchema).optional(),
  settings: importSettingsSchema.optional(),
});

export type ImportDataInput = z.infer<typeof importDataSchema>;

export const settingsSchema = z.object({
  displayName: z.string().min(1, "Display name is required").max(100).optional(),
  email: z.string().email("Must be a valid email").nullable().optional(),
  githubUsername: z.string().max(39).nullable().optional(),
  avatarUrl: z.string().url().nullable().optional().or(z.literal("")),
  preferredFocus: z.string().max(200).nullable().optional(),
  targetCertPath: z.string().max(200).nullable().optional(),
  weeklyGoalHours: z.coerce.number().min(0).max(168).default(10),
  reminderEnabled: z.boolean().default(true),
  reminderFrequency: z
    .enum(["daily", "weekly", "biweekly", "monthly"])
    .default("weekly"),
  theme: z.enum(["light", "dark", "system"]).default("system"),
});

export type SettingsInput = z.infer<typeof settingsSchema>;
