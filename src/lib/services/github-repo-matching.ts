import { db } from "@/lib/db";
import type { GitHubMatchConfidence, GitHubRepoSuggestion } from "@/types";

export interface StoredRepoForMatch {
  id: string;
  name: string;
  fullName: string;
  description: string | null;
  url: string;
  language: string | null;
  topics: string | null;
  lastPushed: Date | null;
}

export interface ProjectForMatch {
  id: string;
  title: string;
  description: string | null;
  technologies: string | null;
  githubUrl: string | null;
  githubRepoUrl: string | null;
  githubRepoName: string | null;
}

function normalizeTokens(text: string): Set<string> {
  const raw = text
    .toLowerCase()
    .replace(/[^a-z0-9+#]+/gi, " ")
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 1);
  return new Set(raw);
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 && b.size === 0) return 0;
  let inter = 0;
  for (const x of a) {
    if (b.has(x)) inter += 1;
  }
  const union = a.size + b.size - inter;
  if (union <= 0) return 0;
  return inter / union;
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** True when the project already has an explicit GitHub link matching stored data. */
function isProjectGitHubLinked(
  project: ProjectForMatch,
  repoUrlSet: Set<string>
): boolean {
  if (project.githubRepoUrl && repoUrlSet.has(project.githubRepoUrl)) return true;
  if (project.githubUrl && repoUrlSet.has(project.githubUrl)) return true;
  return false;
}

function scoreProjectRepo(project: ProjectForMatch, repo: StoredRepoForMatch): number {
  const titleTokens = normalizeTokens(project.title);
  const descTokens = normalizeTokens(project.description ?? "");
  const techTokens = normalizeTokens(
    (project.technologies ?? "").replace(/,/g, " ")
  );
  const projectBlob = normalizeTokens(
    `${project.title} ${project.description ?? ""} ${project.technologies ?? ""}`
  );

  const repoNameTokens = normalizeTokens(repo.name.replace(/[-_]/g, " "));
  const repoDescTokens = normalizeTokens(repo.description ?? "");
  const topicTokens = normalizeTokens((repo.topics ?? "").replace(/,/g, " "));
  const langToken = repo.language ? normalizeTokens(repo.language) : new Set<string>();
  const repoBlob = new Set([
    ...repoNameTokens,
    ...repoDescTokens,
    ...topicTokens,
    ...langToken,
  ]);

  const titleRepoJ = jaccard(titleTokens, repoNameTokens);
  const blobJ = jaccard(projectBlob, repoBlob);

  let bonus = 0;
  const titleSlug = slugify(project.title);
  const repoSlug = slugify(repo.name);
  if (titleSlug && repoSlug && (titleSlug === repoSlug || titleSlug.includes(repoSlug) || repoSlug.includes(titleSlug))) {
    bonus += 0.25;
  }
  if (repo.language && project.technologies?.toLowerCase().includes(repo.language.toLowerCase())) {
    bonus += 0.08;
  }

  const techOverlap = jaccard(techTokens, topicTokens) * 0.5;
  const descOverlap = jaccard(descTokens, repoDescTokens) * 0.35;

  const combined = Math.min(1, titleRepoJ * 0.45 + blobJ * 0.35 + techOverlap + descOverlap + bonus);
  return Number.isFinite(combined) ? combined : 0;
}

function toConfidence(score: number): GitHubMatchConfidence {
  if (score >= 0.45) return "high";
  if (score >= 0.28) return "medium";
  return "low";
}

const MIN_SUGGESTION_SCORE = 0.12;

/**
 * Best repo match per project (public data only). Skips projects already linked to a known repo URL.
 */
export async function getGitHubRepoSuggestionsForProjects(): Promise<GitHubRepoSuggestion[]> {
  const profile = await db.gitHubProfile.findFirst({
    include: {
      repos: {
        orderBy: { lastPushed: "desc" },
      },
    },
  });
  if (!profile?.repos.length) return [];

  const projects = await db.project.findMany({
    select: {
      id: true,
      title: true,
      description: true,
      technologies: true,
      githubUrl: true,
      githubRepoUrl: true,
      githubRepoName: true,
    },
  });

  const repoUrlSet = new Set(profile.repos.map((r) => r.url));
  const suggestions: GitHubRepoSuggestion[] = [];

  for (const p of projects) {
    if (isProjectGitHubLinked(p, repoUrlSet)) continue;

    let best: { repo: (typeof profile.repos)[0]; score: number } | null = null;
    for (const repo of profile.repos) {
      const score = scoreProjectRepo(p, repo);
      if (!best || score > best.score) best = { repo, score };
    }
    if (!best || best.score < MIN_SUGGESTION_SCORE) continue;

    suggestions.push({
      projectId: p.id,
      repoId: best.repo.id,
      repoName: best.repo.name,
      fullName: best.repo.fullName,
      repoUrl: best.repo.url,
      lastPushed: best.repo.lastPushed?.toISOString() ?? null,
      score: Math.round(best.score * 100) / 100,
      confidence: toConfidence(best.score),
    });
  }

  suggestions.sort((a, b) => b.score - a.score);
  return suggestions;
}
