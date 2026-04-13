"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { syncReadinessForCourseId, syncAllCertificationReadiness } from "@/lib/services/cert-readiness";

interface CourseFilters {
  status?: string;
  category?: string;
  phase?: string;
  provider?: string;
  search?: string;
}

interface CreateCourseData {
  title: string;
  provider?: string;
  url?: string;
  category?: string;
  phase?: string;
  languageFocus?: string;
  difficulty?: string;
  status?: string;
  progress?: number;
  startDate?: string | Date;
  targetDate?: string | Date;
  completionDate?: string | Date;
  estimatedHours?: number;
  tags?: string;
  notes?: string;
  certificateUrl?: string;
  skillIds?: string[];
  certIds?: string[];
}

type UpdateCourseData = Partial<CreateCourseData>;

function parseDateField(value: string | Date | undefined | null): Date | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  return new Date(value);
}

export async function getCourses(filters?: CourseFilters) {
  try {
    const where: Record<string, unknown> = {};

    if (filters?.status) {
      where.status = filters.status;
    }
    if (filters?.category) {
      where.category = filters.category;
    }
    if (filters?.phase) {
      where.phase = filters.phase;
    }
    if (filters?.provider) {
      where.provider = filters.provider;
    }
    const q = filters?.search?.trim();
    if (q) {
      where.OR = [
        { title: { contains: q } },
        { notes: { contains: q } },
        { provider: { contains: q } },
      ];
    }

    return await db.course.findMany({
      where,
      include: {
        skills: { include: { skill: true } },
        certifications: { include: { cert: true } },
        projects: { include: { project: true } },
      },
      orderBy: { updatedAt: "desc" },
    });
  } catch (error) {
    throw new Error(
      `Failed to fetch courses: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

export async function getCourseById(id: string) {
  try {
    const course = await db.course.findUnique({
      where: { id },
      include: {
        skills: { include: { skill: true } },
        certifications: { include: { cert: true } },
        projects: { include: { project: true } },
      },
    });

    if (!course) {
      throw new Error(`Course with id "${id}" not found`);
    }

    return course;
  } catch (error) {
    throw new Error(
      `Failed to fetch course: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

export async function createCourse(data: CreateCourseData) {
  try {
    const { skillIds, certIds, startDate, targetDate, completionDate, ...rest } = data;

    const course = await db.course.create({
      data: {
        ...rest,
        startDate: parseDateField(startDate),
        targetDate: parseDateField(targetDate),
        completionDate: parseDateField(completionDate),
        skills: skillIds?.length
          ? {
              create: skillIds.map((skillId) => ({ skillId })),
            }
          : undefined,
        certifications: certIds?.length
          ? {
              create: certIds.map((certId) => ({ certId })),
            }
          : undefined,
      },
      include: {
        skills: { include: { skill: true } },
        certifications: { include: { cert: true } },
      },
    });

    revalidatePath("/courses");
    revalidatePath("/dashboard");
    await syncReadinessForCourseId(course.id);
    return course;
  } catch (error) {
    throw new Error(
      `Failed to create course: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

export async function updateCourse(id: string, data: UpdateCourseData) {
  try {
    const { skillIds, certIds, startDate, targetDate, completionDate, ...rest } = data;

    if (skillIds !== undefined) {
      await db.courseSkill.deleteMany({ where: { courseId: id } });
      if (skillIds.length > 0) {
        await db.courseSkill.createMany({
          data: skillIds.map((skillId) => ({ courseId: id, skillId })),
        });
      }
    }

    if (certIds !== undefined) {
      await db.courseCert.deleteMany({ where: { courseId: id } });
      if (certIds.length > 0) {
        await db.courseCert.createMany({
          data: certIds.map((certId) => ({ courseId: id, certId })),
        });
      }
    }

    const course = await db.course.update({
      where: { id },
      data: {
        ...rest,
        startDate: parseDateField(startDate),
        targetDate: parseDateField(targetDate),
        completionDate: parseDateField(completionDate),
      },
      include: {
        skills: { include: { skill: true } },
        certifications: { include: { cert: true } },
        projects: { include: { project: true } },
      },
    });

    revalidatePath("/courses");
    revalidatePath("/dashboard");
    await syncReadinessForCourseId(id);
    return course;
  } catch (error) {
    throw new Error(
      `Failed to update course: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

export async function deleteCourse(id: string) {
  try {
    await db.course.delete({ where: { id } });

    revalidatePath("/courses");
    revalidatePath("/dashboard");
    await syncAllCertificationReadiness();
    return { success: true };
  } catch (error) {
    throw new Error(
      `Failed to delete course: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}
