"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import {
  syncReadinessForSkillId,
  syncAllCertificationReadiness,
} from "@/lib/services/cert-readiness";

interface SkillFilters {
  status?: string;
  categoryId?: string;
  search?: string;
}

interface CreateSkillData {
  name: string;
  description?: string;
  categoryId: string;
  progress?: number;
  confidence?: number;
  status?: string;
  priority?: string;
  notes?: string;
  targetDate?: string | Date;
  skillIds?: string[];
}

type UpdateSkillData = Partial<CreateSkillData>;

export async function getSkills(filters?: SkillFilters) {
  try {
    const where: Record<string, unknown> = {};

    if (filters?.status) {
      where.status = filters.status;
    }
    if (filters?.categoryId) {
      where.categoryId = filters.categoryId;
    }
    const q = filters?.search?.trim();
    if (q) {
      where.OR = [
        { name: { contains: q } },
        { description: { contains: q } },
      ];
    }

    return await db.skill.findMany({
      where,
      include: {
        category: true,
        courses: { include: { course: true } },
        certifications: { include: { cert: true } },
        projects: { include: { project: true } },
        prerequisites: { include: { prereq: true } },
      },
      orderBy: { updatedAt: "desc" },
    });
  } catch (error) {
    throw new Error(
      `Failed to fetch skills: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

export async function getSkillById(id: string) {
  try {
    const skill = await db.skill.findUnique({
      where: { id },
      include: {
        category: true,
        courses: { include: { course: true } },
        certifications: { include: { cert: true } },
        projects: { include: { project: true } },
        prerequisites: { include: { prereq: true } },
        prerequisiteOf: { include: { skill: true } },
      },
    });

    if (!skill) {
      throw new Error(`Skill with id "${id}" not found`);
    }

    return skill;
  } catch (error) {
    throw new Error(
      `Failed to fetch skill: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

export async function getSkillCategories() {
  try {
    return await db.skillCategory.findMany({
      include: {
        _count: { select: { skills: true } },
      },
      orderBy: { sortOrder: "asc" },
    });
  } catch (error) {
    throw new Error(
      `Failed to fetch skill categories: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

export async function createSkill(data: CreateSkillData) {
  try {
    const { skillIds, targetDate, ...rest } = data;

    const skill = await db.skill.create({
      data: {
        ...rest,
        targetDate: targetDate ? new Date(targetDate) : undefined,
        prerequisites: skillIds?.length
          ? {
              create: skillIds.map((prereqId) => ({ prereqId })),
            }
          : undefined,
      },
      include: {
        category: true,
        prerequisites: { include: { prereq: true } },
      },
    });

    revalidatePath("/skills");
    revalidatePath("/dashboard");
    return skill;
  } catch (error) {
    throw new Error(
      `Failed to create skill: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

export async function updateSkill(id: string, data: UpdateSkillData) {
  try {
    const { skillIds, targetDate, ...rest } = data;

    if (skillIds !== undefined) {
      await db.skillPrereq.deleteMany({ where: { skillId: id } });
      if (skillIds.length > 0) {
        await db.skillPrereq.createMany({
          data: skillIds.map((prereqId) => ({ skillId: id, prereqId })),
        });
      }
    }

    const skill = await db.skill.update({
      where: { id },
      data: {
        ...rest,
        targetDate: targetDate !== undefined ? (targetDate ? new Date(targetDate) : null) : undefined,
      },
      include: {
        category: true,
        courses: { include: { course: true } },
        certifications: { include: { cert: true } },
        projects: { include: { project: true } },
        prerequisites: { include: { prereq: true } },
      },
    });

    revalidatePath("/skills");
    revalidatePath("/dashboard");
    await syncReadinessForSkillId(id);
    return skill;
  } catch (error) {
    throw new Error(
      `Failed to update skill: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

export async function deleteSkill(id: string) {
  try {
    await db.skill.delete({ where: { id } });

    revalidatePath("/skills");
    revalidatePath("/dashboard");
    await syncAllCertificationReadiness();
    return { success: true };
  } catch (error) {
    throw new Error(
      `Failed to delete skill: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}
