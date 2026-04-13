"use client"

import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import { format } from "date-fns"
import { toast } from "sonner"
import {
  Search,
  FolderKanban,
  Plus,
  Pencil,
  Trash2,
  Calendar,
  GitBranch,
  ExternalLink,
  Link2,
  Loader2,
} from "lucide-react"

import { PageHeader } from "@/components/shared/page-header"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { StatusBadge } from "@/components/shared/status-badge"
import { EmptyState } from "@/components/shared/empty-state"
import { DeleteDialog } from "@/components/shared/delete-dialog"
import { ProjectForm } from "@/components/forms/project-form"
import { confirmProjectGitHubLink, deleteProject } from "@/lib/services/projects"
import type { GitHubRepoSuggestion } from "@/types"

interface Skill {
  id: string
  name: string
}

interface Course {
  id: string
  title: string
}

interface Certification {
  id: string
  name: string
}

interface Project {
  id: string
  title: string
  type: string | null
  description: string | null
  status: string
  startDate: string | null
  completionDate: string | null
  githubUrl: string | null
  githubRepoName: string | null
  githubRepoUrl: string | null
  githubLastUpdatedAt: string | null
  liveUrl: string | null
  technologies: string | null
  lessonsLearned: string | null
  notes: string | null
  completeness: number
  skills: { skill: Skill }[]
  courses: { course: Course }[]
  certifications: { cert: Certification }[]
}

interface ProjectsContentProps {
  projects: Project[]
  skills: Skill[]
  courses: Course[]
  certifications: Certification[]
  suggestionByProjectId: Record<string, GitHubRepoSuggestion>
}

function projectGitHubBadge(
  project: Project,
  suggestion: GitHubRepoSuggestion | undefined
): "linked" | "suggested" | "none" {
  const hasCanonical =
    Boolean(project.githubRepoUrl?.trim()) && Boolean(project.githubRepoName?.trim())
  if (hasCanonical || Boolean(project.githubUrl?.trim())) return "linked"
  if (suggestion) return "suggested"
  return "none"
}

const typeLabels: Record<string, string> = {
  lab: "Lab",
  mini_project: "Mini Project",
  full_project: "Full Project",
}

const ALL_VALUE = "__all__"

export function ProjectsContent({
  projects,
  skills,
  courses,
  certifications,
  suggestionByProjectId,
}: ProjectsContentProps) {
  const router = useRouter()
  const [linkingProjectId, setLinkingProjectId] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState(ALL_VALUE)
  const [typeFilter, setTypeFilter] = useState(ALL_VALUE)
  const [formOpen, setFormOpen] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null)

  const filtered = useMemo(() => {
    return projects.filter((proj) => {
      if (
        search &&
        !proj.title.toLowerCase().includes(search.toLowerCase()) &&
        !proj.description?.toLowerCase().includes(search.toLowerCase()) &&
        !proj.technologies?.toLowerCase().includes(search.toLowerCase())
      ) {
        return false
      }
      if (statusFilter !== ALL_VALUE && proj.status !== statusFilter) return false
      if (typeFilter !== ALL_VALUE && proj.type !== typeFilter) return false
      return true
    })
  }, [projects, search, statusFilter, typeFilter])

  function handleEdit(proj: Project) {
    setEditingProject(proj)
    setFormOpen(true)
  }

  function handleAdd() {
    setEditingProject(null)
    setFormOpen(true)
  }

  async function handleDelete() {
    if (!deleteTarget) return
    try {
      await deleteProject(deleteTarget.id)
      toast.success("Project deleted")
      router.refresh()
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete"
      )
    }
  }

  function parseTechnologies(tech: string | null): string[] {
    if (!tech) return []
    return tech
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
  }

  async function handleConfirmSuggestion(projectId: string, s: GitHubRepoSuggestion) {
    setLinkingProjectId(projectId)
    try {
      await confirmProjectGitHubLink(projectId, {
        repoUrl: s.repoUrl,
        repoName: s.repoName,
        fullName: s.fullName,
        lastPushed: s.lastPushed,
      })
      toast.success("GitHub repo linked")
      router.refresh()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to link repo")
    } finally {
      setLinkingProjectId(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projects & Labs"
        description="Build, track, and showcase your hands-on work."
        action={
          <Button onClick={handleAdd}>
            <Plus />
            Add Project
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="pl-8"
          />
        </div>
        <div className="flex gap-2">
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v ?? "")}>
            <SelectTrigger>
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_VALUE}>All Statuses</SelectItem>
              <SelectItem value="planned">Planned</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="on_hold">On Hold</SelectItem>
            </SelectContent>
          </Select>
          <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v ?? "")}>
            <SelectTrigger>
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_VALUE}>All Types</SelectItem>
              <SelectItem value="lab">Lab</SelectItem>
              <SelectItem value="mini_project">Mini Project</SelectItem>
              <SelectItem value="full_project">Full Project</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects found"
          description={
            projects.length === 0
              ? "Create your first project to start building your portfolio."
              : "Try adjusting your filters to find what you're looking for."
          }
          action={
            projects.length === 0 ? (
              <Button onClick={handleAdd}>Add Project</Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((proj) => {
            const techs = parseTechnologies(proj.technologies)
            const suggestion = suggestionByProjectId[proj.id]
            const ghBadge = projectGitHubBadge(proj, suggestion)

            return (
              <Card key={proj.id}>
                <CardContent className="p-6 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold leading-snug truncate">
                        {proj.title}
                      </h3>
                      {proj.description && (
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                          {proj.description}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => handleEdit(proj)}
                      >
                        <Pencil />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => setDeleteTarget(proj)}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <StatusBadge status={proj.status} />
                    {proj.type && (
                      <Badge variant="outline">
                        {typeLabels[proj.type] ?? proj.type}
                      </Badge>
                    )}
                    {ghBadge === "linked" && (
                      <Badge variant="secondary" className="gap-1 text-[10px]">
                        <GitBranch className="size-3" />
                        Linked repo
                      </Badge>
                    )}
                    {ghBadge === "suggested" && (
                      <Badge variant="outline" className="gap-1 border-amber-500/40 text-[10px] text-amber-800 dark:text-amber-200">
                        <Link2 className="size-3" />
                        Suggested repo
                      </Badge>
                    )}
                    {ghBadge === "none" && (
                      <Badge variant="outline" className="text-[10px] text-muted-foreground">
                        No GitHub repo
                      </Badge>
                    )}
                  </div>

                  {ghBadge === "suggested" && suggestion && (
                    <div className="rounded-lg border border-dashed bg-muted/20 p-3 text-xs space-y-2">
                      <p className="text-muted-foreground">
                        Suggested match:{" "}
                        <a
                          href={suggestion.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-primary hover:underline"
                        >
                          {suggestion.fullName}
                        </a>
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline" className="text-[10px] capitalize">
                          {suggestion.confidence} confidence
                        </Badge>
                        <Button
                          size="sm"
                          className="h-7 text-xs"
                          disabled={linkingProjectId === proj.id}
                          onClick={() => handleConfirmSuggestion(proj.id, suggestion)}
                        >
                          {linkingProjectId === proj.id ? (
                            <>
                              <Loader2 className="mr-1 size-3 animate-spin" />
                              Linking…
                            </>
                          ) : (
                            "Confirm link"
                          )}
                        </Button>
                      </div>
                    </div>
                  )}

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Completeness</span>
                      <span className="tabular-nums">{proj.completeness}%</span>
                    </div>
                    <Progress value={proj.completeness} />
                  </div>

                  <div className="space-y-1 text-xs text-muted-foreground">
                    {proj.startDate && (
                      <div className="flex items-center gap-1.5">
                        <Calendar className="size-3" />
                        <span>
                          Started:{" "}
                          {format(new Date(proj.startDate), "MMM d, yyyy")}
                        </span>
                      </div>
                    )}
                    {proj.completionDate && (
                      <div className="flex items-center gap-1.5">
                        <Calendar className="size-3" />
                        <span>
                          Completed:{" "}
                          {format(new Date(proj.completionDate), "MMM d, yyyy")}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      {(proj.githubRepoUrl || proj.githubUrl) && (
                        <a
                          href={proj.githubRepoUrl ?? proj.githubUrl ?? "#"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-primary hover:underline"
                        >
                          <GitBranch className="size-3" />
                          {proj.githubRepoName ? `${proj.githubRepoName}` : "GitHub"}
                        </a>
                      )}
                      {proj.liveUrl && (
                        <a
                          href={proj.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-primary hover:underline"
                        >
                          <ExternalLink className="size-3" />
                          Live
                        </a>
                      )}
                    </div>
                  </div>

                  {techs.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {techs.map((tech) => (
                        <Badge key={tech} variant="outline" className="text-[10px]">
                          {tech}
                        </Badge>
                      ))}
                    </div>
                  )}

                  {proj.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {proj.skills.map((s) => (
                        <Badge
                          key={s.skill.id}
                          variant="secondary"
                          className="text-[10px]"
                        >
                          {s.skill.name}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      <ProjectForm
        key={editingProject?.id ?? "new"}
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open)
          if (!open) setEditingProject(null)
        }}
        project={editingProject}
        skills={skills}
        courses={courses}
        certifications={certifications}
      />

      <DeleteDialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        title="Delete Project"
        description={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
        onConfirm={handleDelete}
      />
    </div>
  )
}
