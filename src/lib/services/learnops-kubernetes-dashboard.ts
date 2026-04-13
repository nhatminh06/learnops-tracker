import { db } from "@/lib/db";
import { safeIntPercent } from "@/lib/services/learnops-path-scoring";

export const KUBERNETES_PATH_COVERAGE_SKILL_NAMES = [
  "Containers",
  "Kubernetes basics",
  "Pods",
  "Services",
  "Deployments",
  "Kubernetes networking",
  "Kubernetes storage",
  "Kubernetes scheduling",
  "Kubernetes troubleshooting",
  "Kubernetes security basics",
] as const;

export interface PathCertRow {
  id: string;
  name: string;
  level: string | null;
  pathOrder: number | null;
  isPrimaryTarget: boolean;
  readiness: number;
  progress: number;
  status: string;
}

export interface PathSkillCoverageRow {
  id: string;
  name: string;
  status: string;
  progress: number;
}

export interface LearnOpsKubernetesDashboardData {
  pathCerts: PathCertRow[];
  entryCert: PathCertRow | null;
  advancedCert: PathCertRow | null;
  primaryCert: PathCertRow | null;
  primaryReadiness: number;
  skillCoverage: {
    not_started: PathSkillCoverageRow[];
    in_progress: PathSkillCoverageRow[];
    completed: PathSkillCoverageRow[];
  };
  relatedCourses: Array<{ id: string; title: string; progress: number; status: string }>;
  relatedProjects: Array<{ id: string; title: string; completeness: number; status: string }>;
}

function isSkillCompletedStatus(status: string): boolean {
  return status === "learned" || status === "mastered";
}

export async function getLearnOpsKubernetesDashboardData(): Promise<LearnOpsKubernetesDashboardData> {
  const k8sCertsRaw = await db.certification.findMany({
    where: { pathGroup: "kubernetes" },
    orderBy: [{ pathOrder: "asc" }, { name: "asc" }],
  });

  const pathCerts: PathCertRow[] = k8sCertsRaw.map((c) => ({
    id: c.id,
    name: c.name,
    level: c.level,
    pathOrder: c.pathOrder,
    isPrimaryTarget: c.isPrimaryTarget,
    readiness: safeIntPercent(c.readiness),
    progress: safeIntPercent(c.progress),
    status: c.status,
  }));

  const byOrder = (o: number | null | undefined) =>
    pathCerts.filter((c) => c.pathOrder === o).sort((a, b) => a.name.localeCompare(b.name))[0] ?? null;

  const entryCert = byOrder(0) ?? pathCerts[0] ?? null;
  const advancedCert = byOrder(1) ?? pathCerts[pathCerts.length - 1] ?? null;
  const primaryCert =
    pathCerts.find((c) => c.isPrimaryTarget) ?? entryCert ?? pathCerts[0] ?? null;
  const primaryReadiness = primaryCert?.readiness ?? 0;

  const coverageNames = [...KUBERNETES_PATH_COVERAGE_SKILL_NAMES];
  const skillsRaw = await db.skill.findMany({
    where: { name: { in: coverageNames } },
    select: { id: true, name: true, status: true, progress: true },
  });
  const byName = new Map(skillsRaw.map((s) => [s.name, s]));
  const ordered = coverageNames
    .map((n) => byName.get(n))
    .filter((s): s is NonNullable<typeof s> => s != null);

  const not_started: PathSkillCoverageRow[] = [];
  const in_progress: PathSkillCoverageRow[] = [];
  const completed: PathSkillCoverageRow[] = [];
  for (const s of ordered) {
    const row: PathSkillCoverageRow = {
      id: s.id,
      name: s.name,
      status: s.status,
      progress: safeIntPercent(s.progress),
    };
    if (isSkillCompletedStatus(s.status)) completed.push(row);
    else if (s.status === "in_progress") in_progress.push(row);
    else not_started.push(row);
  }

  let relatedCourses: LearnOpsKubernetesDashboardData["relatedCourses"] = [];
  let relatedProjects: LearnOpsKubernetesDashboardData["relatedProjects"] = [];
  if (primaryCert) {
    const [courseLinks, projectLinks] = await Promise.all([
      db.courseCert.findMany({
        where: { certId: primaryCert.id },
        include: { course: { select: { id: true, title: true, progress: true, status: true } } },
      }),
      db.projectCert.findMany({
        where: { certId: primaryCert.id },
        include: {
          project: { select: { id: true, title: true, completeness: true, status: true } },
        },
      }),
    ]);
    relatedCourses = courseLinks.map((l) => ({
      id: l.course.id,
      title: l.course.title,
      progress: safeIntPercent(l.course.progress),
      status: l.course.status,
    }));
    relatedProjects = projectLinks.map((l) => ({
      id: l.project.id,
      title: l.project.title,
      completeness: safeIntPercent(l.project.completeness),
      status: l.project.status,
    }));
  }

  return {
    pathCerts,
    entryCert,
    advancedCert,
    primaryCert,
    primaryReadiness,
    skillCoverage: { not_started, in_progress, completed },
    relatedCourses,
    relatedProjects,
  };
}
