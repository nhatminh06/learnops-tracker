"use server";

import { db } from "@/lib/db";
import {
  computeReadinessPercent,
  syncCertificationReadinessWithClient,
  syncAllCertificationReadinessWithClient,
  syncReadinessForSkillIdWithClient,
  syncReadinessForCourseIdWithClient,
  syncReadinessForProjectIdWithClient,
} from "@/lib/cert-readiness-logic";

export { computeReadinessPercent };

export async function syncCertificationReadiness(certId: string): Promise<number> {
  return syncCertificationReadinessWithClient(db, certId);
}

export async function syncAllCertificationReadiness(): Promise<void> {
  return syncAllCertificationReadinessWithClient(db);
}

export async function syncReadinessForSkillId(skillId: string): Promise<void> {
  return syncReadinessForSkillIdWithClient(db, skillId);
}

export async function syncReadinessForCourseId(courseId: string): Promise<void> {
  return syncReadinessForCourseIdWithClient(db, courseId);
}

export async function syncReadinessForProjectId(projectId: string): Promise<void> {
  return syncReadinessForProjectIdWithClient(db, projectId);
}
