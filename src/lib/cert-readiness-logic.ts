import type { PrismaClient } from "@/generated/prisma/client";

function avg(nums: number[]): number {
  const valid = nums.filter((n) => Number.isFinite(n));
  if (valid.length === 0) return 0;
  const s = valid.reduce((a, b) => a + b, 0);
  const m = s / valid.length;
  return Number.isFinite(m) ? m : 0;
}

/** Certification readiness (0–100) from linked skills, courses, and ProjectCert-linked projects only. */
export function computeReadinessPercent(input: {
  skillProgresses: number[];
  courseProgresses: number[];
  projectCompletenesses: number[];
}): number {
  const s = avg(input.skillProgresses);
  const c = avg(input.courseProgresses);
  const p = avg(input.projectCompletenesses);
  const parts: number[] = [];
  if (input.skillProgresses.length > 0) parts.push(s);
  if (input.courseProgresses.length > 0) parts.push(c);
  if (input.projectCompletenesses.length > 0) parts.push(p);
  if (parts.length === 0) return 0;
  const combined = parts.reduce((a, b) => a + b, 0) / parts.length;
  const rounded = Math.round(Math.min(100, Math.max(0, combined)));
  return Number.isFinite(rounded) ? rounded : 0;
}

export async function syncCertificationReadinessWithClient(
  prisma: PrismaClient,
  certId: string
): Promise<number> {
  const cert = await prisma.certification.findUnique({
    where: { id: certId },
    include: {
      skills: { include: { skill: true } },
      courses: { include: { course: true } },
      projects: { include: { project: true } },
    },
  });
  if (!cert) return 0;

  const readiness = computeReadinessPercent({
    skillProgresses: cert.skills.map((x) => x.skill.progress),
    courseProgresses: cert.courses.map((x) => x.course.progress),
    projectCompletenesses: cert.projects.map((x) => x.project.completeness),
  });

  await prisma.certification.update({
    where: { id: certId },
    data: { readiness },
  });
  return readiness;
}

export async function syncAllCertificationReadinessWithClient(
  prisma: PrismaClient
): Promise<void> {
  const ids = await prisma.certification.findMany({ select: { id: true } });
  for (const { id } of ids) {
    await syncCertificationReadinessWithClient(prisma, id);
  }
}

export async function syncReadinessForSkillIdWithClient(
  prisma: PrismaClient,
  skillId: string
): Promise<void> {
  const links = await prisma.certSkill.findMany({
    where: { skillId },
    select: { certId: true },
  });
  const certIds = [...new Set(links.map((l) => l.certId))];
  for (const id of certIds) {
    await syncCertificationReadinessWithClient(prisma, id);
  }
}

export async function syncReadinessForCourseIdWithClient(
  prisma: PrismaClient,
  courseId: string
): Promise<void> {
  const links = await prisma.courseCert.findMany({
    where: { courseId },
    select: { certId: true },
  });
  const certIds = [...new Set(links.map((l) => l.certId))];
  for (const id of certIds) {
    await syncCertificationReadinessWithClient(prisma, id);
  }
}

export async function syncReadinessForProjectIdWithClient(
  prisma: PrismaClient,
  projectId: string
): Promise<void> {
  const links = await prisma.projectCert.findMany({
    where: { projectId },
    select: { certId: true },
  });
  const certIds = [...new Set(links.map((l) => l.certId))];
  for (const id of certIds) {
    await syncCertificationReadinessWithClient(prisma, id);
  }
}
