"use client"

import { useState, useMemo } from "react"
import { format } from "date-fns"
import {
  GitBranch,
  Star,
  GitFork,
  ExternalLink,
  RefreshCw,
  Link2,
  Users,
  BookOpen,
  Loader2,
} from "lucide-react"
import { toast } from "sonner"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { EmptyState } from "@/components/shared/empty-state"
import { confirmProjectGitHubLink } from "@/lib/services/projects"
import type { GitHubRepoSuggestion } from "@/types"

interface SerializedRepo {
  id: string
  profileId: string
  name: string
  fullName: string
  description: string | null
  url: string
  language: string | null
  stars: number
  forks: number
  isForked: boolean
  lastPushed: string | null
  topics: string | null
  createdAt: string
  updatedAt: string
}

interface SerializedProfile {
  id: string
  username: string
  avatarUrl: string | null
  bio: string | null
  publicRepos: number
  followers: number
  following: number
  lastFetched: string | null
  createdAt: string
  updatedAt: string
  repos: SerializedRepo[]
}

interface Project {
  id: string
  title: string
  githubUrl: string | null
  githubRepoName: string | null
  githubRepoUrl: string | null
  githubLastUpdatedAt: string | null
}

interface GitHubContentProps {
  initialData: SerializedProfile | null
  githubUsername: string | null
  projects: Project[]
  suggestions: GitHubRepoSuggestion[]
}

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572a5",
  Rust: "#dea584",
  Go: "#00add8",
  Java: "#b07219",
  "C++": "#f34b7d",
  C: "#555555",
  Ruby: "#701516",
  PHP: "#4F5D95",
  Swift: "#F05138",
  Kotlin: "#A97BFF",
  Dart: "#00B4AB",
  Shell: "#89e051",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Lua: "#000080",
  Zig: "#ec915c",
  Elixir: "#6e4a7e",
  Haskell: "#5e5086",
}

export function GitHubContent({
  initialData,
  githubUsername,
  projects,
  suggestions,
}: GitHubContentProps) {
  const data = initialData
  const [username, setUsername] = useState(githubUsername ?? "")
  const [syncing, setSyncing] = useState(false)
  const [linkDialogOpen, setLinkDialogOpen] = useState(false)
  const [linkTarget, setLinkTarget] = useState<SerializedRepo | null>(null)
  const [selectedProjectId, setSelectedProjectId] = useState<string>("")
  const [linking, setLinking] = useState(false)

  const languageStats = useMemo(() => {
    if (!data?.repos) return []
    const counts: Record<string, number> = {}
    for (const repo of data.repos) {
      if (repo.language) {
        counts[repo.language] = (counts[repo.language] || 0) + 1
      }
    }
    const total = Object.values(counts).reduce((s, c) => s + c, 0)
    return Object.entries(counts)
      .map(([language, count]) => ({
        language,
        count,
        percentage: total > 0 ? Math.round((count / total) * 100) : 0,
        color: LANGUAGE_COLORS[language] ?? "#6b7280",
      }))
      .sort((a, b) => b.count - a.count)
  }, [data?.repos])

  async function handleSync() {
    const target = username.trim()
    if (!target) {
      toast.error("Please enter a GitHub username")
      return
    }

    setSyncing(true)
    try {
      const res = await fetch("/api/github", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: target }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error ?? "Sync failed")
      }

      toast.success("GitHub data synced successfully")
      window.location.reload()
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to sync GitHub data"
      )
    } finally {
      setSyncing(false)
    }
  }

  function openLinkDialog(repo: SerializedRepo) {
    setLinkTarget(repo)
    setSelectedProjectId("")
    setLinkDialogOpen(true)
  }

  async function handleLinkProject() {
    if (!selectedProjectId || !linkTarget) return

    setLinking(true)
    try {
      await confirmProjectGitHubLink(selectedProjectId, {
        repoUrl: linkTarget.url,
        repoName: linkTarget.name,
        fullName: linkTarget.fullName,
        lastPushed: linkTarget.lastPushed,
      })

      toast.success("Repository linked to project")
      setLinkDialogOpen(false)
      window.location.reload()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to link repository to project")
    } finally {
      setLinking(false)
    }
  }

  async function handleConfirmSuggestion(s: GitHubRepoSuggestion) {
    setLinking(true)
    try {
      await confirmProjectGitHubLink(s.projectId, {
        repoUrl: s.repoUrl,
        repoName: s.repoName,
        fullName: s.fullName,
        lastPushed: s.lastPushed,
      })
      toast.success("Suggested link confirmed")
      window.location.reload()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to confirm link")
    } finally {
      setLinking(false)
    }
  }

  if (!githubUsername && !data) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-4 py-12">
          <div className="flex size-12 items-center justify-center rounded-xl bg-muted">
            <GitBranch className="size-6 text-muted-foreground" />
          </div>
          <div className="space-y-1 text-center">
            <h3 className="text-base font-semibold">
              Connect your GitHub account
            </h3>
            <p className="max-w-sm text-sm text-muted-foreground">
              Enter your GitHub username to analyze your repositories and track
              your coding activity.
            </p>
          </div>
          <div className="flex w-full max-w-sm gap-2">
            <Input
              placeholder="GitHub username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSync()}
            />
            <Button onClick={handleSync} disabled={syncing}>
              {syncing ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                "Connect"
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (githubUsername && !data) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-4 py-12">
          <EmptyState
            icon={GitBranch}
            title="No cached data"
            description={`Sync GitHub data for @${githubUsername} to get started.`}
            action={
              <Button onClick={handleSync} disabled={syncing}>
                {syncing ? (
                  <Loader2 className="mr-2 size-4 animate-spin" />
                ) : (
                  <RefreshCw className="mr-2 size-4" />
                )}
                Sync Now
              </Button>
            }
          />
        </CardContent>
      </Card>
    )
  }

  if (!data) return null

  return (
    <div className="space-y-6">
      {/* Profile Card */}
      <Card>
        <CardContent className="flex flex-col items-center gap-6 p-6 sm:flex-row sm:items-start">
          <Avatar className="size-20">
            <AvatarImage src={data.avatarUrl ?? undefined} alt={data.username} />
            <AvatarFallback>{data.username.slice(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-2 text-center sm:text-left">
            <div className="flex flex-col items-center gap-2 sm:flex-row">
              <h2 className="text-xl font-bold">{data.username}</h2>
              <a
                href={`https://github.com/${data.username}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-foreground"
              >
                <ExternalLink className="size-4" />
              </a>
            </div>
            {data.bio && (
              <p className="text-sm text-muted-foreground">{data.bio}</p>
            )}
            <div className="flex flex-wrap justify-center gap-4 text-sm text-muted-foreground sm:justify-start">
              <span className="flex items-center gap-1.5">
                <BookOpen className="size-4" />
                <strong className="text-foreground">{data.publicRepos}</strong>{" "}
                repos
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="size-4" />
                <strong className="text-foreground">{data.followers}</strong>{" "}
                followers
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="size-4" />
                <strong className="text-foreground">{data.following}</strong>{" "}
                following
              </span>
            </div>
            {data.lastFetched && (
              <p className="text-xs text-muted-foreground">
                Last synced {format(new Date(data.lastFetched), "PPp")}
              </p>
            )}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleSync}
            disabled={syncing}
          >
            {syncing ? (
              <Loader2 className="mr-2 size-4 animate-spin" />
            ) : (
              <RefreshCw className="mr-2 size-4" />
            )}
            Sync
          </Button>
        </CardContent>
      </Card>

      {/* Suggested repo ↔ project matches (recommendations only) */}
      {suggestions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>
              Suggested repo links{" "}
              <span className="font-normal text-muted-foreground">
                ({suggestions.length})
              </span>
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Heuristic matches from public repo titles, topics, and your project text. Confirm only
              when it feels right — nothing links automatically.
            </p>
          </CardHeader>
          <CardContent className="space-y-3">
            {suggestions.map((s) => {
              const proj = projects.find((p) => p.id === s.projectId)
              return (
                <div
                  key={`${s.projectId}-${s.repoId}`}
                  className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-1 text-sm">
                    <p className="font-medium leading-snug">
                      <span className="text-muted-foreground">Project:</span>{" "}
                      {proj?.title ?? "Unknown project"}
                    </p>
                    <p className="leading-snug">
                      <span className="text-muted-foreground">Repo:</span>{" "}
                      <a
                        href={s.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline"
                      >
                        {s.fullName}
                      </a>
                    </p>
                    <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                      <Badge variant="outline" className="text-[10px] capitalize">
                        {s.confidence} confidence
                      </Badge>
                      <span className="tabular-nums">score {s.score}</span>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    className="shrink-0"
                    disabled={linking}
                    onClick={() => handleConfirmSuggestion(s)}
                  >
                    Confirm link
                  </Button>
                </div>
              )
            })}
          </CardContent>
        </Card>
      )}

      {/* Language Stats */}
      {languageStats.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Language Distribution</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex h-3 overflow-hidden rounded-full">
              {languageStats.map((stat) => (
                <div
                  key={stat.language}
                  className="transition-all"
                  style={{
                    width: `${stat.percentage}%`,
                    backgroundColor: stat.color,
                    minWidth: stat.percentage > 0 ? "4px" : 0,
                  }}
                  title={`${stat.language}: ${stat.percentage}%`}
                />
              ))}
            </div>
            <div className="flex flex-wrap gap-3">
              {languageStats.slice(0, 10).map((stat) => (
                <div key={stat.language} className="flex items-center gap-1.5">
                  <span
                    className="size-2.5 rounded-full"
                    style={{ backgroundColor: stat.color }}
                  />
                  <span className="text-xs text-muted-foreground">
                    {stat.language}{" "}
                    <strong className="text-foreground">
                      {stat.percentage}%
                    </strong>
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Repositories */}
      <Card>
        <CardHeader>
          <CardTitle>
            Repositories{" "}
            <span className="font-normal text-muted-foreground">
              ({data.repos.length})
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {data.repos.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No repositories found.
            </p>
          ) : (
            <div className="grid gap-3">
              {data.repos.map((repo) => (
                <div
                  key={repo.id}
                  className="flex flex-col gap-2 rounded-lg border p-4 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={repo.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-semibold text-primary hover:underline"
                      >
                        {repo.name}
                      </a>
                      {repo.isForked && (
                        <Badge variant="outline" className="text-[10px]">
                          Fork
                        </Badge>
                      )}
                      {repo.language && (
                        <Badge variant="secondary" className="gap-1">
                          <span
                            className="size-2 rounded-full"
                            style={{
                              backgroundColor:
                                LANGUAGE_COLORS[repo.language] ?? "#6b7280",
                            }}
                          />
                          {repo.language}
                        </Badge>
                      )}
                    </div>
                    {repo.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {repo.description}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      {repo.stars > 0 && (
                        <span className="flex items-center gap-1">
                          <Star className="size-3" /> {repo.stars}
                        </span>
                      )}
                      {repo.forks > 0 && (
                        <span className="flex items-center gap-1">
                          <GitFork className="size-3" /> {repo.forks}
                        </span>
                      )}
                      {repo.lastPushed && (
                        <span>
                          Updated{" "}
                          {format(new Date(repo.lastPushed), "MMM d, yyyy")}
                        </span>
                      )}
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="shrink-0"
                    onClick={() => openLinkDialog(repo)}
                  >
                    <Link2 className="mr-1.5 size-3.5" />
                    Link to Project
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Link to Project Dialog */}
      <Dialog open={linkDialogOpen} onOpenChange={setLinkDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Link to Project</DialogTitle>
            <DialogDescription>
              Select a project to link this repository to.
            </DialogDescription>
          </DialogHeader>
          <Select value={selectedProjectId} onValueChange={(v) => setSelectedProjectId(v ?? "")}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select a project" />
            </SelectTrigger>
            <SelectContent>
              {projects.map((project) => (
                <SelectItem key={project.id} value={project.id}>
                  {project.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {projects.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No projects available. Create a project first.
            </p>
          )}
          <DialogFooter>
            <Button
              onClick={handleLinkProject}
              disabled={!selectedProjectId || linking}
            >
              {linking ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Linking…
                </>
              ) : (
                "Link"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
