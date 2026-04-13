"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { syncCertificationReadiness } from "@/lib/services/cert-readiness";

interface CertificationFilters {
  status?: string;
  provider?: string;
  search?: string;
}

interface CreateCertificationData {
  name: string;
  provider?: string;
  level?: string;
  pathGroup?: string | null;
  pathOrder?: number | null;
  isPrimaryTarget?: boolean;
  progress?: number;
  targetDate?: string | Date;
  examDate?: string | Date;
  status?: string;
  cost?: number;
  expirationDate?: string | Date;
  renewalNeeded?: boolean;
  notes?: string;
  studyResources?: string;
  practiceScore?: number;
  proofUrl?: string;
  skillIds?: string[];
  courseIds?: string[];
  projectIds?: string[];
}

type UpdateCertificationData = Partial<CreateCertificationData>;

function parseDateField(value: string | Date | undefined | null): Date | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  return new Date(value);
}

export async function getCertifications(filters?: CertificationFilters) {
  try {
    const where: Record<string, unknown> = {};

    if (filters?.status) {
      where.status = filters.status;
    }
    if (filters?.provider) {
      where.provider = filters.provider;
    }
    const q = filters?.search?.trim();
    if (q) {
      where.OR = [
        { name: { contains: q } },
        { notes: { contains: q } },
        { provider: { contains: q } },
      ];
    }

    return await db.certification.findMany({
      where,
      include: {
        skills: { include: { skill: true } },
        courses: { include: { course: true } },
        projects: { include: { project: true } },
      },
      orderBy: { updatedAt: "desc" },
    });
  } catch (error) {
    throw new Error(
      `Failed to fetch certifications: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

export async function getCertificationById(id: string) {
  try {
    const cert = await db.certification.findUnique({
      where: { id },
      include: {
        skills: { include: { skill: true } },
        courses: { include: { course: true } },
        projects: { include: { project: true } },
      },
    });

    if (!cert) {
      throw new Error(`Certification with id "${id}" not found`);
    }

    return cert;
  } catch (error) {
    throw new Error(
      `Failed to fetch certification: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

export async function createCertification(data: CreateCertificationData) {
  try {
    const {
      skillIds,
      courseIds,
      projectIds,
      targetDate,
      examDate,
      expirationDate,
      ...rest
    } = data;

    const { readiness, ...safeRest } = rest as typeof rest & { readiness?: number };
    void readiness;

    const cert = await db.certification.create({
      data: {
        ...safeRest,
        readiness: 0,
        targetDate: parseDateField(targetDate),
        examDate: parseDateField(examDate),
        expirationDate: parseDateField(expirationDate),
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
        projects: projectIds?.length
          ? {
              create: projectIds.map((projectId) => ({ projectId })),
            }
          : undefined,
      },
      include: {
        skills: { include: { skill: true } },
        courses: { include: { course: true } },
        projects: { include: { project: true } },
      },
    });

    revalidatePath("/certifications");
    revalidatePath("/dashboard");
    await syncCertificationReadiness(cert.id);
    return db.certification.findUniqueOrThrow({
      where: { id: cert.id },
      include: {
        skills: { include: { skill: true } },
        courses: { include: { course: true } },
        projects: { include: { project: true } },
      },
    });
  } catch (error) {
    throw new Error(
      `Failed to create certification: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

export async function updateCertification(
  id: string,
  data: UpdateCertificationData
) {
  try {
    const {
      skillIds,
      courseIds,
      projectIds,
      targetDate,
      examDate,
      expirationDate,
      ...rest
    } = data;

    const { readiness, ...safeRest } = rest as typeof rest & { readiness?: number };
    void readiness;

    if (skillIds !== undefined) {
      await db.certSkill.deleteMany({ where: { certId: id } });
      if (skillIds.length > 0) {
        await db.certSkill.createMany({
          data: skillIds.map((skillId) => ({ certId: id, skillId })),
        });
      }
    }

    if (courseIds !== undefined) {
      await db.courseCert.deleteMany({ where: { certId: id } });
      if (courseIds.length > 0) {
        await db.courseCert.createMany({
          data: courseIds.map((courseId) => ({ certId: id, courseId })),
        });
      }
    }

    if (projectIds !== undefined) {
      await db.projectCert.deleteMany({ where: { certId: id } });
      if (projectIds.length > 0) {
        await db.projectCert.createMany({
          data: projectIds.map((projectId) => ({ certId: id, projectId })),
        });
      }
    }

    await db.certification.update({
      where: { id },
      data: {
        ...safeRest,
        targetDate: parseDateField(targetDate),
        examDate: parseDateField(examDate),
        expirationDate: parseDateField(expirationDate),
      },
      include: {
        skills: { include: { skill: true } },
        courses: { include: { course: true } },
        projects: { include: { project: true } },
      },
    });

    revalidatePath("/certifications");
    revalidatePath("/dashboard");
    await syncCertificationReadiness(id);
    return db.certification.findUniqueOrThrow({
      where: { id },
      include: {
        skills: { include: { skill: true } },
        courses: { include: { course: true } },
        projects: { include: { project: true } },
      },
    });
  } catch (error) {
    throw new Error(
      `Failed to update certification: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

export async function deleteCertification(id: string) {
  try {
    await db.certification.delete({ where: { id } });

    revalidatePath("/certifications");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    throw new Error(
      `Failed to delete certification: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}
