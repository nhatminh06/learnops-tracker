import { db } from "@/lib/db";
import { safeIntPercent } from "@/lib/services/learnops-path-scoring";

import type { PathCertRow, PathSkillCoverageRow } from "@/lib/services/learnops-kubernetes-dashboard";

export const TERRAFORM_PATH_COVERAGE_SKILL_NAMES = [
  "Infrastructure as Code concepts",
  "Terraform CLI",
  "Terraform providers",
  "Terraform resources",
  "Terraform state management",
  "Terraform modules",
  "Terraform variables",
  "Terraform outputs",
  "Terraform plan and apply workflow",
] as const;

export interface InfraLabRow {
  id: string;
  title: string;
  category: string;
  status: string;
  progress: number;
  notes: string | null;
  dateCompleted: string | null;
  relatedSkillName: string | null;
  relatedCertName: string | null;
}

export interface LearnOpsTerraformDashboardData {
  terraformCert: PathCertRow | null;
  certReadiness: number;
  skillCoverage: {
    not_started: PathSkillCoverageRow[];
    in_progress: PathSkillCoverageRow[];
    completed: PathSkillCoverageRow[];
  };
  infraLabs: InfraLabRow[];
}

function isSkillCompletedStatus(status: string): boolean {
  return status === "learned" || status === "mastered";
}

export async function getLearnOpsTerraformDashboardData(): Promise<LearnOpsTerraformDashboardData> {
  const tfCertRaw = await db.certification.findFirst({
    where: { pathGroup: "iac" },
    orderBy: [{ pathOrder: "asc" }, { name: "asc" }],
  });

  const terraformCert: PathCertRow | null = tfCertRaw
    ? {
        id: tfCertRaw.id,
        name: tfCertRaw.name,
        level: tfCertRaw.level,
        pathOrder: tfCertRaw.pathOrder,
        isPrimaryTarget: tfCertRaw.isPrimaryTarget,
        readiness: safeIntPercent(tfCertRaw.readiness),
        progress: safeIntPercent(tfCertRaw.progress),
        status: tfCertRaw.status,
      }
    : null;

  const certReadiness = terraformCert?.readiness ?? 0;

  const coverageNames = [...TERRAFORM_PATH_COVERAGE_SKILL_NAMES];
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

  const labsRaw = await db.infraLab.findMany({
    where: { category: "Terraform" },
    orderBy: [{ title: "asc" }],
    include: {
      skill: { select: { name: true } },
      certification: { select: { name: true } },
    },
  });

  const infraLabs: InfraLabRow[] = labsRaw.map((l) => ({
    id: l.id,
    title: l.title,
    category: l.category,
    status: l.status,
    progress: safeIntPercent(l.progress),
    notes: l.notes,
    dateCompleted: l.dateCompleted?.toISOString() ?? null,
    relatedSkillName: l.skill?.name ?? null,
    relatedCertName: l.certification?.name ?? null,
  }));

  return {
    terraformCert,
    certReadiness,
    skillCoverage: { not_started, in_progress, completed },
    infraLabs,
  };
}
