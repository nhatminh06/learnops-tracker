import yaml from "js-yaml";
import { db } from "@/lib/db";

export interface ImportSkill {
  name: string;
  categoryName?: string;
  description?: string | null;
  progress?: number;
  confidence?: number;
  status?: string;
  priority?: string;
  notes?: string | null;
}

export interface ImportCourse {
  title: string;
  provider?: string | null;
  url?: string | null;
  category?: string | null;
  difficulty?: string;
  status?: string;
  progress?: number;
  estimatedHours?: number | null;
  notes?: string | null;
}

export interface ImportCertification {
  name: string;
  provider?: string | null;
  level?: string | null;
  status?: string;
  readiness?: number;
  notes?: string | null;
}

export interface ImportProject {
  title: string;
  type?: string;
  description?: string | null;
  status?: string;
  completeness?: number;
  githubUrl?: string | null;
  liveUrl?: string | null;
  technologies?: string | null;
  notes?: string | null;
}

export interface ImportSettings {
  displayName?: string;
  email?: string | null;
  githubUsername?: string | null;
  weeklyGoalHours?: number;
  theme?: string;
}

export interface ImportData {
  skills?: ImportSkill[];
  courses?: ImportCourse[];
  certifications?: ImportCertification[];
  projects?: ImportProject[];
  settings?: ImportSettings;
}

export interface ImportResult {
  success: boolean;
  errors: string[];
  imported: {
    skills: number;
    courses: number;
    certifications: number;
    projects: number;
  };
}

export async function exportData(
  format: "json" | "yaml"
): Promise<string> {
  const [skills, courses, certs, projects, settings] = await Promise.all([
    db.skill.findMany({ include: { category: true } }),
    db.course.findMany(),
    db.certification.findMany(),
    db.project.findMany(),
    db.userSettings.findFirst(),
  ]);

  const data = {
    skills: skills.map((s) => ({
      name: s.name,
      categoryName: s.category.name,
      description: s.description,
      progress: s.progress,
      confidence: s.confidence,
      status: s.status,
      priority: s.priority,
      notes: s.notes,
    })),
    courses: courses.map((c) => ({
      title: c.title,
      provider: c.provider,
      url: c.url,
      category: c.category,
      difficulty: c.difficulty,
      status: c.status,
      progress: c.progress,
      estimatedHours: c.estimatedHours,
      notes: c.notes,
    })),
    certifications: certs.map((c) => ({
      name: c.name,
      provider: c.provider,
      level: c.level,
      status: c.status,
      readiness: c.readiness,
      notes: c.notes,
    })),
    projects: projects.map((p) => ({
      title: p.title,
      type: p.type,
      description: p.description,
      status: p.status,
      completeness: p.completeness,
      githubUrl: p.githubUrl,
      liveUrl: p.liveUrl,
      technologies: p.technologies,
      notes: p.notes,
    })),
    settings: settings
      ? {
          displayName: settings.displayName,
          email: settings.email,
          githubUsername: settings.githubUsername,
          weeklyGoalHours: settings.weeklyGoalHours,
          theme: settings.theme,
        }
      : undefined,
  };

  if (format === "yaml") {
    return yaml.dump(data, { noRefs: true, sortKeys: false });
  }
  return JSON.stringify(data, null, 2);
}

export async function importData(data: ImportData): Promise<ImportResult> {
  const errors: string[] = [];
  const imported = { skills: 0, courses: 0, certifications: 0, projects: 0 };

  if (data.skills?.length) {
    for (const skill of data.skills) {
      try {
        const categoryName = skill.categoryName || "Uncategorized";
        const category = await db.skillCategory.upsert({
          where: { name: categoryName },
          create: { name: categoryName },
          update: {},
        });

        await db.skill.create({
          data: {
            name: skill.name,
            categoryId: category.id,
            description: skill.description ?? null,
            progress: skill.progress ?? 0,
            confidence: skill.confidence ?? 0,
            status: skill.status ?? "not_started",
            priority: skill.priority ?? "medium",
            notes: skill.notes ?? null,
          },
        });
        imported.skills++;
      } catch (e) {
        errors.push(
          `Failed to import skill "${skill.name}": ${e instanceof Error ? e.message : String(e)}`
        );
      }
    }
  }

  if (data.courses?.length) {
    for (const course of data.courses) {
      try {
        await db.course.create({
          data: {
            title: course.title,
            provider: course.provider ?? null,
            url: course.url ?? null,
            category: course.category ?? null,
            difficulty: course.difficulty ?? "beginner",
            status: course.status ?? "not_started",
            progress: course.progress ?? 0,
            estimatedHours: course.estimatedHours ?? null,
            notes: course.notes ?? null,
          },
        });
        imported.courses++;
      } catch (e) {
        errors.push(
          `Failed to import course "${course.title}": ${e instanceof Error ? e.message : String(e)}`
        );
      }
    }
  }

  if (data.certifications?.length) {
    for (const cert of data.certifications) {
      try {
        await db.certification.create({
          data: {
            name: cert.name,
            provider: cert.provider ?? null,
            level: cert.level ?? null,
            status: cert.status ?? "planned",
            readiness: cert.readiness ?? 0,
            notes: cert.notes ?? null,
          },
        });
        imported.certifications++;
      } catch (e) {
        errors.push(
          `Failed to import certification "${cert.name}": ${e instanceof Error ? e.message : String(e)}`
        );
      }
    }
  }

  if (data.projects?.length) {
    for (const project of data.projects) {
      try {
        await db.project.create({
          data: {
            title: project.title,
            type: project.type ?? "project",
            description: project.description ?? null,
            status: project.status ?? "planned",
            completeness: project.completeness ?? 0,
            githubUrl: project.githubUrl ?? null,
            liveUrl: project.liveUrl ?? null,
            technologies: project.technologies ?? null,
            notes: project.notes ?? null,
          },
        });
        imported.projects++;
      } catch (e) {
        errors.push(
          `Failed to import project "${project.title}": ${e instanceof Error ? e.message : String(e)}`
        );
      }
    }
  }

  if (data.settings) {
    try {
      const existing = await db.userSettings.findFirst();
      if (existing) {
        await db.userSettings.update({
          where: { id: existing.id },
          data: {
            ...(data.settings.displayName && {
              displayName: data.settings.displayName,
            }),
            ...(data.settings.email !== undefined && {
              email: data.settings.email,
            }),
            ...(data.settings.githubUsername !== undefined && {
              githubUsername: data.settings.githubUsername,
            }),
            ...(data.settings.weeklyGoalHours !== undefined && {
              weeklyGoalHours: data.settings.weeklyGoalHours,
            }),
            ...(data.settings.theme && { theme: data.settings.theme }),
          },
        });
      } else {
        await db.userSettings.create({
          data: {
            displayName: data.settings.displayName ?? "DevOps Learner",
            email: data.settings.email ?? null,
            githubUsername: data.settings.githubUsername ?? null,
            weeklyGoalHours: data.settings.weeklyGoalHours ?? 10,
            theme: data.settings.theme ?? "system",
          },
        });
      }
    } catch (e) {
      errors.push(
        `Failed to import settings: ${e instanceof Error ? e.message : String(e)}`
      );
    }
  }

  return {
    success: errors.length === 0,
    errors,
    imported,
  };
}

export function parseImportFile(
  content: string,
  format: "json" | "yaml"
): ImportData {
  if (format === "yaml") {
    return yaml.load(content) as ImportData;
  }
  return JSON.parse(content) as ImportData;
}
