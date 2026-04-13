import { db } from "@/lib/db";

export interface ProgressScores {
  overall: number;
  skills: number;
  courses: number;
  projects: number;
  certifications: number;
  byCategory: Record<string, number>;
}

export function computeSkillScore(
  skills: { progress: number }[]
): number {
  if (skills.length === 0) return 0;
  const total = skills.reduce(
    (sum, s) => sum + (Number.isFinite(s.progress) ? s.progress : 0),
    0
  );
  const n = Math.round(total / skills.length);
  return Number.isFinite(n) ? n : 0;
}

export function computeCourseScore(
  courses: { progress: number; status: string }[]
): number {
  if (courses.length === 0) return 0;
  const total = courses.reduce((sum, c) => {
    const weight = c.status === "completed" ? 1.0 : 0.8;
    const p = Number.isFinite(c.progress) ? c.progress : 0;
    return sum + p * weight;
  }, 0);
  const maxPossible = courses.reduce((sum, c) => {
    const weight = c.status === "completed" ? 1.0 : 0.8;
    return sum + 100 * weight;
  }, 0);
  if (maxPossible === 0) return 0;
  return Math.round((total / maxPossible) * 100);
}

export function computeProjectScore(
  projects: { completeness: number }[]
): number {
  if (projects.length === 0) return 0;
  const total = projects.reduce(
    (sum, p) => sum + (Number.isFinite(p.completeness) ? p.completeness : 0),
    0
  );
  const n = Math.round(total / projects.length);
  return Number.isFinite(n) ? n : 0;
}

export function computeCertScore(
  certs: { readiness: number }[]
): number {
  if (certs.length === 0) return 0;
  const total = certs.reduce(
    (sum, c) => sum + (Number.isFinite(c.readiness) ? c.readiness : 0),
    0
  );
  const n = Math.round(total / certs.length);
  return Number.isFinite(n) ? n : 0;
}

export function computeOverallProgress(scores: {
  skills: number;
  courses: number;
  projects: number;
  certifications: number;
}): number {
  const raw =
    (Number.isFinite(scores.skills) ? scores.skills : 0) * 0.35 +
    (Number.isFinite(scores.courses) ? scores.courses : 0) * 0.25 +
    (Number.isFinite(scores.projects) ? scores.projects : 0) * 0.2 +
    (Number.isFinite(scores.certifications) ? scores.certifications : 0) * 0.2;
  const n = Math.round(raw);
  return Number.isFinite(n) ? n : 0;
}

export function computeCategoryProgress(
  skills: { progress: number; categoryId: string }[],
  categories: { id: string; name: string }[]
): Record<string, number> {
  const result: Record<string, number> = {};
  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

  const grouped = new Map<string, number[]>();
  for (const skill of skills) {
    const name = categoryMap.get(skill.categoryId) ?? skill.categoryId;
    if (!grouped.has(name)) grouped.set(name, []);
    grouped.get(name)!.push(skill.progress);
  }

  for (const [name, values] of grouped) {
    if (values.length === 0) continue;
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    result[name] = Math.round(Number.isFinite(avg) ? avg : 0);
  }

  return result;
}

export async function getProgressScores(): Promise<ProgressScores> {
  const [skills, courses, projects, certs, categories] = await Promise.all([
    db.skill.findMany({ select: { progress: true, categoryId: true } }),
    db.course.findMany({ select: { progress: true, status: true } }),
    db.project.findMany({ select: { completeness: true } }),
    db.certification.findMany({ select: { readiness: true } }),
    db.skillCategory.findMany({ select: { id: true, name: true } }),
  ]);

  const skillsScore = computeSkillScore(skills);
  const coursesScore = computeCourseScore(courses);
  const projectsScore = computeProjectScore(projects);
  const certsScore = computeCertScore(certs);

  return {
    overall: computeOverallProgress({
      skills: skillsScore,
      courses: coursesScore,
      projects: projectsScore,
      certifications: certsScore,
    }),
    skills: skillsScore,
    courses: coursesScore,
    projects: projectsScore,
    certifications: certsScore,
    byCategory: computeCategoryProgress(skills, categories),
  };
}
