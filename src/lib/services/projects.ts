"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import {
  syncReadinessForProjectId,
  syncAllCertificationReadiness,
} from "@/lib/services/cert-readiness";

interface ProjectFilters {
  status?: string;
  type?: string;
  search?: string;
}

interface CreateProjectData {
  title: string;
  type?: string;
  description?: string;
  status?: string;
  startDate?: string | Date;
  completionDate?: string | Date;
  githubUrl?: string;
  githubRepoName?: string | null;
  githubRepoUrl?: string | null;
  githubLastUpdatedAt?: string | Date | null;
  liveUrl?: string;
  technologies?: string;
  lessonsLearned?: string;
  imageUrls?: string;
  notes?: string;
  completeness?: number;
  skillIds?: string[];
  courseIds?: string[];
  certificationIds?: string[];
}

type UpdateProjectData = Partial<CreateProjectData>;

function parseDateField(value: string | Date | undefined | null): Date | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  return new Date(value);
}

const projectBaseInclude = {
  skills: { include: { skill: true } },
  courses: { include: { course: true } },
} as const;

/** Load ProjectCert rows separately (avoids `include: { certifications }` on Project when the generated client is out of sync with `schema.prisma`). */
async function attachProjectCertifications<P extends { id: string }>(projects: P[]) {
  if (projects.length === 0) {
    return projects.map((p) => ({ ...p, certifications: [] }));
  }
  const links = await loadProjectCertLinks(projects.map((p) => p.id));
  const byProject = new Map<string, typeof links>();
  for (const row of links) {
    const list = byProject.get(row.projectId) ?? [];
    list.push(row);
    byProject.set(row.projectId, list);
  }
  return projects.map((p) => ({
    ...p,
    certifications: byProject.get(p.id) ?? [],
  }));
}

async function loadProjectCertLinks(projectIds: string[]) {
  if (projectIds.length === 0) return [];
  return db.projectCert.findMany({
    where: { projectId: { in: projectIds } },
    include: { cert: true },
  });
}

export async function getProjects(filters?: ProjectFilters) {
  try {
    const where: Record<string, unknown> = {};

    if (filters?.status) {
      where.status = filters.status;
    }
    if (filters?.type) {
      where.type = filters.type;
    }
    const q = filters?.search?.trim();
    if (q) {
      // SQLite string filters do not support `mode: "insensitive"` in Prisma.
      where.OR = [
        { title: { contains: q } },
        { description: { contains: q } },
        { notes: { contains: q } },
      ];
    }

    const projects = await db.project.findMany({
      where,
      include: projectBaseInclude,
      orderBy: { updatedAt: "desc" },
    });
    return attachProjectCertifications(projects);
  } catch (error) {
    throw new Error(
      `Failed to fetch projects: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

export async function getProjectById(id: string) {
  try {
    const project = await db.project.findUnique({
      where: { id },
      include: projectBaseInclude,
    });

    if (!project) {
      throw new Error(`Project with id "${id}" not found`);
    }

    const [withCerts] = await attachProjectCertifications([project]);
    return withCerts;
  } catch (error) {
    throw new Error(
      `Failed to fetch project: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

export async function createProject(data: CreateProjectData) {
  try {
    const { skillIds, courseIds, certificationIds, startDate, completionDate, ...rest } = data;

    const project = await db.project.create({
      data: {
        ...rest,
        startDate: parseDateField(startDate),
        completionDate: parseDateField(completionDate),
        skills: skillIds?.length
          ? {
              create: skillIds.map((skillId) => ({ skillId })),
            }
          : undefined,
        courses: courseIds?.length
          ? {
              create: courseIds.map((courseId) => ({ courseId })),
            }
          : undefined,
      },
      include: projectBaseInclude,
    });

    if (certificationIds?.length) {
      await db.projectCert.createMany({
        data: certificationIds.map((certId) => ({
          projectId: project.id,
          certId,
        })),
      });
    }

    revalidatePath("/projects");
    revalidatePath("/dashboard");
    if (certificationIds?.length) {
      await syncReadinessForProjectId(project.id);
    }
    const [withCerts] = await attachProjectCertifications([project]);
    return withCerts;
  } catch (error) {
    throw new Error(
      `Failed to create project: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

export async function updateProject(id: string, data: UpdateProjectData) {
  try {
    const { skillIds, courseIds, certificationIds, startDate, completionDate, ...rest } = data;

    if (skillIds !== undefined) {
      await db.projectSkill.deleteMany({ where: { projectId: id } });
      if (skillIds.length > 0) {
        await db.projectSkill.createMany({
          data: skillIds.map((skillId) => ({ projectId: id, skillId })),
        });
      }
    }

    if (courseIds !== undefined) {
      await db.projectCourse.deleteMany({ where: { projectId: id } });
      if (courseIds.length > 0) {
        await db.projectCourse.createMany({
          data: courseIds.map((courseId) => ({ projectId: id, courseId })),
        });
      }
    }

    if (certificationIds !== undefined) {
      await db.projectCert.deleteMany({ where: { projectId: id } });
      if (certificationIds.length > 0) {
        await db.projectCert.createMany({
          data: certificationIds.map((certId) => ({ projectId: id, certId })),
        });
      }
    }

    const project = await db.project.update({
      where: { id },
      data: {
        ...rest,
        startDate: parseDateField(startDate),
        completionDate: parseDateField(completionDate),
      },
      include: projectBaseInclude,
    });

    revalidatePath("/projects");
    revalidatePath("/dashboard");
    await syncReadinessForProjectId(id);
    const [withCerts] = await attachProjectCertifications([project]);
    return withCerts;
  } catch (error) {
    throw new Error(
      `Failed to update project: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

/** Confirms a suggested public repo link (sets canonical GitHub fields + githubUrl for legacy UI). */
export async function confirmProjectGitHubLink(
  projectId: string,
  payload: {
    repoUrl: string;
    repoName: string;
    fullName: string;
    lastPushed?: string | null;
  }
) {
  const last = payload.lastPushed ? new Date(payload.lastPushed) : new Date();
  return updateProject(projectId, {
    githubUrl: payload.repoUrl,
    githubRepoUrl: payload.repoUrl,
    githubRepoName: payload.repoName,
    githubLastUpdatedAt: Number.isNaN(last.getTime()) ? new Date() : last,
  });
}

export async function deleteProject(id: string) {
  try {
    await db.project.delete({ where: { id } });

    revalidatePath("/projects");
    revalidatePath("/dashboard");
    await syncAllCertificationReadiness();
    return { success: true };
  } catch (error) {
    throw new Error(
      `Failed to delete project: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}
