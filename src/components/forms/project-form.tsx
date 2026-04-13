"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import {
  Dialog,
  DialogContent,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ScrollArea } from "@/components/ui/scroll-area"
import { createProject, updateProject } from "@/lib/services/projects"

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

interface ProjectData {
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
  certifications?: { cert: Certification }[]
}

interface ProjectFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  project?: ProjectData | null
  skills: Skill[]
  courses: Course[]
  certifications: Certification[]
}

function toDateInputValue(value: string | null | undefined): string {
  if (!value) return ""
  const d = new Date(value)
  if (isNaN(d.getTime())) return ""
  return d.toISOString().split("T")[0]
}

export function ProjectForm({
  open,
  onOpenChange,
  project,
  skills,
  courses,
  certifications,
}: ProjectFormProps) {
  const router = useRouter()
  const isEdit = !!project

  const [loading, setLoading] = useState(false)
  const [title, setTitle] = useState(project?.title ?? "")
  const [type, setType] = useState(project?.type ?? "lab")
  const [description, setDescription] = useState(project?.description ?? "")
  const [status, setStatus] = useState(project?.status ?? "planned")
  const [startDate, setStartDate] = useState(
    toDateInputValue(project?.startDate)
  )
  const [completionDate, setCompletionDate] = useState(
    toDateInputValue(project?.completionDate)
  )
  const [githubUrl, setGithubUrl] = useState(project?.githubUrl ?? "")
  const [liveUrl, setLiveUrl] = useState(project?.liveUrl ?? "")
  const [technologies, setTechnologies] = useState(
    project?.technologies ?? ""
  )
  const [lessonsLearned, setLessonsLearned] = useState(
    project?.lessonsLearned ?? ""
  )
  const [notes, setNotes] = useState(project?.notes ?? "")
  const [completeness, setCompleteness] = useState(
    project?.completeness ?? 0
  )
  const [selectedSkillIds, setSelectedSkillIds] = useState<string[]>(
    project?.skills.map((s) => s.skill.id) ?? []
  )
  const [selectedCourseIds, setSelectedCourseIds] = useState<string[]>(
    project?.courses.map((c) => c.course.id) ?? []
  )
  const [selectedCertificationIds, setSelectedCertificationIds] = useState<
    string[]
  >(project?.certifications?.map((c) => c.cert.id) ?? [])

  function toggleSkill(id: string) {
    setSelectedSkillIds((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    )
  }

  function toggleCourse(id: string) {
    setSelectedCourseIds((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    )
  }

  function toggleCertification(id: string) {
    setSelectedCertificationIds((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) {
      toast.error("Title is required")
      return
    }

    setLoading(true)
    try {
      const data = {
        title: title.trim(),
        type: type || undefined,
        description: description.trim() || undefined,
        status,
        startDate: startDate || undefined,
        completionDate: completionDate || undefined,
        githubUrl: githubUrl.trim() || undefined,
        liveUrl: liveUrl.trim() || undefined,
        technologies: technologies.trim() || undefined,
        lessonsLearned: lessonsLearned.trim() || undefined,
        notes: notes.trim() || undefined,
        completeness,
        skillIds: selectedSkillIds,
        courseIds: selectedCourseIds,
        certificationIds: selectedCertificationIds,
      }

      if (isEdit) {
        await updateProject(project.id, data)
        toast.success("Project updated")
      } else {
        await createProject(data)
        toast.success("Project created")
      }

      onOpenChange(false)
      router.refresh()
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong"
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit Project" : "Add Project"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update project details."
              : "Track a new project or lab."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="proj-title">Title *</Label>
            <Input
              id="proj-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="My Portfolio Website"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={type} onValueChange={(v) => setType(v ?? "")}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="lab">Lab</SelectItem>
                  <SelectItem value="mini_project">Mini Project</SelectItem>
                  <SelectItem value="full_project">Full Project</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={status} onValueChange={(v) => setStatus(v ?? "")}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="planned">Planned</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="on_hold">On Hold</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="proj-description">Description</Label>
            <Textarea
              id="proj-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this project about?"
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="proj-completeness">
              Completeness ({completeness}%)
            </Label>
            <Input
              id="proj-completeness"
              type="range"
              min={0}
              max={100}
              value={completeness}
              onChange={(e) => setCompleteness(parseInt(e.target.value))}
              className="h-8 px-0"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="proj-start">Start Date</Label>
              <Input
                id="proj-start"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="proj-completion">Completion Date</Label>
              <Input
                id="proj-completion"
                type="date"
                value={completionDate}
                onChange={(e) => setCompletionDate(e.target.value)}
              />
            </div>
          </div>

          {(project?.githubRepoName || project?.githubRepoUrl) && (
            <div className="rounded-lg border bg-muted/30 px-3 py-2 text-xs text-muted-foreground space-y-1">
              <p className="font-medium text-foreground">GitHub link (from analyzer)</p>
              {project.githubRepoName && <p>Repo: {project.githubRepoName}</p>}
              {project.githubRepoUrl && (
                <p className="truncate">
                  <a href={project.githubRepoUrl} className="text-primary hover:underline" target="_blank" rel="noreferrer">
                    {project.githubRepoUrl}
                  </a>
                </p>
              )}
              {project.githubLastUpdatedAt && (
                <p>Last updated (sync): {new Date(project.githubLastUpdatedAt).toLocaleString()}</p>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="proj-github">GitHub URL</Label>
              <Input
                id="proj-github"
                type="url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/..."
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="proj-live">Live URL</Label>
              <Input
                id="proj-live"
                type="url"
                value={liveUrl}
                onChange={(e) => setLiveUrl(e.target.value)}
                placeholder="https://..."
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="proj-tech">Technologies</Label>
            <Input
              id="proj-tech"
              value={technologies}
              onChange={(e) => setTechnologies(e.target.value)}
              placeholder="React, TypeScript, Tailwind (comma-separated)"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="proj-lessons">Lessons Learned</Label>
            <Textarea
              id="proj-lessons"
              value={lessonsLearned}
              onChange={(e) => setLessonsLearned(e.target.value)}
              placeholder="Key takeaways from this project..."
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="proj-notes">Notes</Label>
            <Textarea
              id="proj-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any additional notes..."
              rows={2}
            />
          </div>

          {skills.length > 0 && (
            <div className="space-y-2">
              <Label>Linked Skills</Label>
              <ScrollArea className="h-32 rounded-lg border p-2">
                <div className="space-y-1">
                  {skills.map((skill) => (
                    <label
                      key={skill.id}
                      className="flex items-center gap-2 rounded px-2 py-1 text-sm hover:bg-muted cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedSkillIds.includes(skill.id)}
                        onChange={() => toggleSkill(skill.id)}
                        className="size-3.5 rounded"
                      />
                      {skill.name}
                    </label>
                  ))}
                </div>
              </ScrollArea>
            </div>
          )}

          {courses.length > 0 && (
            <div className="space-y-2">
              <Label>Linked Courses</Label>
              <ScrollArea className="h-32 rounded-lg border p-2">
                <div className="space-y-1">
                  {courses.map((course) => (
                    <label
                      key={course.id}
                      className="flex items-center gap-2 rounded px-2 py-1 text-sm hover:bg-muted cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedCourseIds.includes(course.id)}
                        onChange={() => toggleCourse(course.id)}
                        className="size-3.5 rounded"
                      />
                      {course.title}
                    </label>
                  ))}
                </div>
              </ScrollArea>
            </div>
          )}

          {certifications.length > 0 && (
            <div className="space-y-2">
              <Label>Linked Certifications</Label>
              <ScrollArea className="h-32 rounded-lg border p-2">
                <div className="space-y-1">
                  {certifications.map((cert) => (
                    <label
                      key={cert.id}
                      className="flex items-center gap-2 rounded px-2 py-1 text-sm hover:bg-muted cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedCertificationIds.includes(cert.id)}
                        onChange={() => toggleCertification(cert.id)}
                        className="size-3.5 rounded"
                      />
                      {cert.name}
                    </label>
                  ))}
                </div>
              </ScrollArea>
            </div>
          )}

          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancel
            </DialogClose>
            <Button type="submit" disabled={loading}>
              {loading
                ? isEdit
                  ? "Updating..."
                  : "Creating..."
                : isEdit
                  ? "Update"
                  : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
