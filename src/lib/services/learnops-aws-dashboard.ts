"use server";

import { db } from "@/lib/db";

const COURSE_PHASE_ORDER = [
  "Phase 1 — Foundation",
  "Phase 2 — Services and Containers",
  "Phase 3 — Systems",
  "Phase 4 — Cloud and DevOps Certifications",
] as const;

const ROADMAP_CATEGORY_NAMES = [
  "Shell",
  "CLI Tools",
  "Git",
  "Web Server",
  "Docker",
  "Networking",
  "Database",
  "OS Concepts",
  "Distributed Systems",
] as const;

export interface AwsPathCertRow {
  id: string;
  name: string;
  level: string | null;
  pathOrder: number | null;
  isPrimaryTarget: boolean;
  readiness: number;
  progress: number;
  status: string;
}

export interface AwsSkillCoverageRow {
  id: string;
  name: string;
  status: string;
  progress: number;
}

export interface CoursePhaseSummary {
  phase: string;
  courses: Array<{
    id: string;
    title: string;
    status: string;
    progress: number;
    languageFocus: string | null;
  }>;
}

export interface LearnOpsAwsDashboardData {
  awsPathCerts: AwsPathCertRow[];
  primaryAwsCert: AwsPathCertRow | null;
  nextAwsCert: AwsPathCertRow | null;
  primaryReadiness: number;
  awsSkillCoverage: {
    not_started: AwsSkillCoverageRow[];
    in_progress: AwsSkillCoverageRow[];
    completed: AwsSkillCoverageRow[];
  };
  coursePhaseSummaries: CoursePhaseSummary[];
  currentCoursePhase: string | null;
  suggestedNextCourse: { id: string; title: string; phase: string | null } | null;
  activeCertificationTargets: Array<{ id: string; name: string; provider: string | null }>;
  roadmapCategories: Array<{
    name: string;
    avgProgress: number;
    skillCount: number;
  }>;
}

function isSkillCompletedStatus(status: string): boolean {
  return status === "learned" || status === "mastered";
}

export async function getLearnOpsAwsDashboardData(): Promise<LearnOpsAwsDashboardData> {
  const awsCertsRaw = await db.certification.findMany({
    where: { pathGroup: "aws" },
    orderBy: [{ pathOrder: "asc" }, { name: "asc" }],
  });

  const awsPathCerts: AwsPathCertRow[] = awsCertsRaw.map((c) => ({
    id: c.id,
    name: c.name,
    level: c.level,
    pathOrder: c.pathOrder,
    isPrimaryTarget: c.isPrimaryTarget,
    readiness: Number.isFinite(c.readiness) ? c.readiness : 0,
    progress: Number.isFinite(c.progress) ? c.progress : 0,
    status: c.status,
  }));

  const primaryAwsCert =
    awsPathCerts.find((c) => c.isPrimaryTarget) ??
    awsPathCerts.find((c) => c.name.includes("CloudOps")) ??
    awsPathCerts[0] ??
    null;

  const po = primaryAwsCert?.pathOrder;
  const nextAwsCert =
    po != null
      ? [...awsPathCerts]
          .filter((c) => c.pathOrder != null && c.pathOrder > po)
          .sort((a, b) => (a.pathOrder ?? 0) - (b.pathOrder ?? 0))[0] ?? null
      : null;

  const primaryReadiness = primaryAwsCert?.readiness ?? 0;

  const awsCertIds = awsCertsRaw.map((c) => c.id);
  const certSkillLinks =
    awsCertIds.length === 0
      ? []
      : await db.certSkill.findMany({
          where: { certId: { in: awsCertIds } },
          include: { skill: true },
        });

  const skillMap = new Map<string, AwsSkillCoverageRow>();
  for (const row of certSkillLinks) {
    const s = row.skill;
    if (!skillMap.has(s.id)) {
      skillMap.set(s.id, {
        id: s.id,
        name: s.name,
        status: s.status,
        progress: Number.isFinite(s.progress) ? s.progress : 0,
      });
    }
  }

  const allAwsSkills = [...skillMap.values()];
  const not_started: AwsSkillCoverageRow[] = [];
  const in_progress: AwsSkillCoverageRow[] = [];
  const completed: AwsSkillCoverageRow[] = [];
  for (const s of allAwsSkills) {
    if (isSkillCompletedStatus(s.status)) completed.push(s);
    else if (s.status === "in_progress") in_progress.push(s);
    else not_started.push(s);
  }

  const courses = await db.course.findMany({
    orderBy: [{ phase: "asc" }, { title: "asc" }],
    select: {
      id: true,
      title: true,
      phase: true,
      status: true,
      progress: true,
      languageFocus: true,
    },
  });

  const coursePhaseSummaries: CoursePhaseSummary[] = COURSE_PHASE_ORDER.map((phase) => ({
    phase,
    courses: courses
      .filter((c) => c.phase === phase)
      .map((c) => ({
        id: c.id,
        title: c.title,
        status: c.status,
        progress: Number.isFinite(c.progress) ? c.progress : 0,
        languageFocus: c.languageFocus,
      })),
  }));

  let currentCoursePhase: string | null = null;
  for (const phase of COURSE_PHASE_ORDER) {
    const inPhase = courses.filter((c) => c.phase === phase);
    if (inPhase.length === 0) continue;
    const unfinished = inPhase.some(
      (c) => c.status !== "completed" && (c.progress ?? 0) < 100
    );
    if (unfinished) {
      currentCoursePhase = phase;
      break;
    }
  }

  let suggestedNextCourse: LearnOpsAwsDashboardData["suggestedNextCourse"] = null;
  outer: for (const phase of COURSE_PHASE_ORDER) {
    const inPhase = courses.filter((c) => c.phase === phase);
    for (const c of inPhase) {
      if (c.status !== "completed" && (c.progress ?? 0) < 100) {
        suggestedNextCourse = {
          id: c.id,
          title: c.title,
          phase: c.phase,
        };
        break outer;
      }
    }
  }

  const activeCerts = await db.certification.findMany({
    where: {
      OR: [{ isPrimaryTarget: true }, { status: { in: ["studying", "scheduled"] } }],
    },
    select: { id: true, name: true, provider: true },
    orderBy: { updatedAt: "desc" },
  });

  const categories = await db.skillCategory.findMany({
    where: { name: { in: [...ROADMAP_CATEGORY_NAMES] } },
    include: {
      skills: { select: { progress: true } },
    },
  });

  const catByName = new Map(categories.map((c) => [c.name, c]));
  const roadmapCategories = ROADMAP_CATEGORY_NAMES.map((name) => {
    const cat = catByName.get(name);
    const skills = cat?.skills ?? [];
    const avg =
      skills.length === 0
        ? 0
        : Math.round(
            skills.reduce((sum, s) => sum + (Number.isFinite(s.progress) ? s.progress : 0), 0) /
              skills.length
          );
    return {
      name,
      avgProgress: Number.isFinite(avg) ? avg : 0,
      skillCount: skills.length,
    };
  });

  return {
    awsPathCerts,
    primaryAwsCert,
    nextAwsCert,
    primaryReadiness,
    awsSkillCoverage: { not_started, in_progress, completed },
    coursePhaseSummaries,
    currentCoursePhase,
    suggestedNextCourse,
    activeCertificationTargets: activeCerts,
    roadmapCategories,
  };
}
