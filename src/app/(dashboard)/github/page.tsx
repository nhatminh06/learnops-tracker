import { getStoredGitHubData } from "@/lib/github"
import { getGitHubRepoSuggestionsForProjects } from "@/lib/services/github-repo-matching"
import { getSettings } from "@/lib/services/settings"
import { getProjects } from "@/lib/services/projects"
import { PageHeader } from "@/components/shared/page-header"
import { GitHubContent } from "./github-content"

export default async function GitHubPage() {
  const [storedData, settings, projects, suggestions] = await Promise.all([
    getStoredGitHubData().catch(() => null),
    getSettings().catch(() => null),
    getProjects().catch(() => []),
    getGitHubRepoSuggestionsForProjects().catch(() => []),
  ])

  const serializedData = storedData
    ? {
        ...storedData,
        lastFetched: storedData.lastFetched?.toISOString() ?? null,
        createdAt: storedData.createdAt.toISOString(),
        updatedAt: storedData.updatedAt.toISOString(),
        repos: storedData.repos.map((repo) => ({
          ...repo,
          lastPushed: repo.lastPushed?.toISOString() ?? null,
          createdAt: repo.createdAt.toISOString(),
          updatedAt: repo.updatedAt.toISOString(),
        })),
      }
    : null

  const serializedProjects = projects.map((p) => ({
    id: p.id,
    title: p.title,
    githubUrl: p.githubUrl,
    githubRepoName: p.githubRepoName,
    githubRepoUrl: p.githubRepoUrl,
    githubLastUpdatedAt: p.githubLastUpdatedAt?.toISOString() ?? null,
  }))

  return (
    <div className="space-y-6">
      <PageHeader
        title="GitHub Analyzer"
        description="Sync and analyze your GitHub repositories"
      />
      <GitHubContent
        initialData={serializedData}
        githubUsername={settings?.githubUsername ?? null}
        projects={serializedProjects}
        suggestions={suggestions}
      />
    </div>
  )
}
