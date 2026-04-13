"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { createCourse, updateCourse } from "@/lib/services/courses"
import {
  Dialog,
  DialogContent,
  DialogClose,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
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

interface AvailableSkill {
  id: string
  name: string
}

interface AvailableCert {
  id: string
  name: string
}

interface CourseFormData {
  id: string
  title: string
  provider: string | null
  url: string | null
  category: string | null
  phase: string | null
  languageFocus: string | null
  difficulty: string
  status: string
  progress: number
  startDate: string | null
  targetDate: string | null
  completionDate: string | null
  estimatedHours: number | null
  tags: string | null
  notes: string | null
  certificateUrl: string | null
  skills: Array<{ skill: { id: string; name: string } }>
  certifications: Array<{ cert: { id: string; name: string } }>
}

interface CourseFormProps {
  course?: CourseFormData
  availableSkills: AvailableSkill[]
  availableCertifications: AvailableCert[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
}

function dateToInput(iso: string | null): string {
  return iso ? iso.split("T")[0] : ""
}

export function CourseForm({
  course,
  availableSkills,
  availableCertifications,
  open,
  onOpenChange,
  onSuccess,
}: CourseFormProps) {
  const router = useRouter()
  const isEditing = !!course

  const [title, setTitle] = useState(course?.title ?? "")
  const [provider, setProvider] = useState(course?.provider ?? "")
  const [url, setUrl] = useState(course?.url ?? "")
  const [category, setCategory] = useState(course?.category ?? "")
  const [phase, setPhase] = useState(course?.phase ?? "")
  const [languageFocus, setLanguageFocus] = useState(
    course?.languageFocus ?? ""
  )
  const [difficulty, setDifficulty] = useState(
    course?.difficulty ?? "beginner"
  )
  const [status, setStatus] = useState(course?.status ?? "not_started")
  const [progress, setProgress] = useState(course?.progress ?? 0)
  const [startDate, setStartDate] = useState(
    dateToInput(course?.startDate ?? null)
  )
  const [targetDate, setTargetDate] = useState(
    dateToInput(course?.targetDate ?? null)
  )
  const [completionDate, setCompletionDate] = useState(
    dateToInput(course?.completionDate ?? null)
  )
  const [estimatedHours, setEstimatedHours] = useState(
    course?.estimatedHours?.toString() ?? ""
  )
  const [tags, setTags] = useState(course?.tags ?? "")
  const [notes, setNotes] = useState(course?.notes ?? "")
  const [certificateUrl, setCertificateUrl] = useState(
    course?.certificateUrl ?? ""
  )
  const [selectedSkillIds, setSelectedSkillIds] = useState<Set<string>>(
    new Set(course?.skills.map((s) => s.skill.id) ?? [])
  )
  const [selectedCertIds, setSelectedCertIds] = useState<Set<string>>(
    new Set(course?.certifications.map((c) => c.cert.id) ?? [])
  )
  const [loading, setLoading] = useState(false)

  function toggleSkill(id: string) {
    setSelectedSkillIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function toggleCert(id: string) {
    setSelectedCertIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function resetForm() {
    if (!isEditing) {
      setTitle("")
      setProvider("")
      setUrl("")
      setCategory("")
      setPhase("")
      setLanguageFocus("")
      setDifficulty("beginner")
      setStatus("not_started")
      setProgress(0)
      setStartDate("")
      setTargetDate("")
      setCompletionDate("")
      setEstimatedHours("")
      setTags("")
      setNotes("")
      setCertificateUrl("")
      setSelectedSkillIds(new Set())
      setSelectedCertIds(new Set())
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) {
      toast.error("Course title is required")
      return
    }

    setLoading(true)
    try {
      const data = {
        title: title.trim(),
        provider: provider.trim() || undefined,
        url: url.trim() || undefined,
        category: category.trim() || undefined,
        phase: phase.trim() || undefined,
        languageFocus: languageFocus.trim() || undefined,
        difficulty,
        status,
        progress,
        startDate: startDate || undefined,
        targetDate: targetDate || undefined,
        completionDate: completionDate || undefined,
        estimatedHours: estimatedHours
          ? Number(estimatedHours)
          : undefined,
        tags: tags.trim() || undefined,
        notes: notes.trim() || undefined,
        certificateUrl: certificateUrl.trim() || undefined,
        skillIds: [...selectedSkillIds],
        certIds: [...selectedCertIds],
      }

      if (isEditing) {
        await updateCourse(course.id, data)
        toast.success("Course updated successfully")
      } else {
        await createCourse(data)
        toast.success("Course created successfully")
      }

      resetForm()
      onOpenChange(false)
      onSuccess?.()
      router.refresh()
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Something went wrong"
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Course" : "Add Course"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update the details for this course."
              : "Add a new course to track your learning."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="course-title">Title *</Label>
            <Input
              id="course-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Complete React Developer Course"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="course-phase">Phase</Label>
              <Input
                id="course-phase"
                value={phase}
                onChange={(e) => setPhase(e.target.value)}
                placeholder="e.g. Phase 1 — Foundation"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="course-lang-focus">Language focus</Label>
              <Input
                id="course-lang-focus"
                value={languageFocus}
                onChange={(e) => setLanguageFocus(e.target.value)}
                placeholder="e.g. Go / Python"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="course-provider">Provider</Label>
              <Input
                id="course-provider"
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
                placeholder="e.g. Udemy, Coursera"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="course-category">Category</Label>
              <Input
                id="course-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Frontend, DevOps"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="course-url">URL</Label>
            <Input
              id="course-url"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Difficulty</Label>
              <Select value={difficulty} onValueChange={(v) => setDifficulty(v ?? "")}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                  <SelectItem value="expert">Expert</SelectItem>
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
                  <SelectItem value="not_started">Not Started</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="dropped">Dropped</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="course-progress">
                Progress ({progress}%)
              </Label>
              <Input
                id="course-progress"
                type="range"
                min={0}
                max={100}
                value={progress}
                onChange={(e) => setProgress(Number(e.target.value))}
                className="h-8 cursor-pointer px-0"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="course-hours">Estimated Hours</Label>
              <Input
                id="course-hours"
                type="number"
                min={0}
                step={0.5}
                value={estimatedHours}
                onChange={(e) => setEstimatedHours(e.target.value)}
                placeholder="e.g. 40"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="course-start">Start Date</Label>
              <Input
                id="course-start"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="course-target">Target Date</Label>
              <Input
                id="course-target"
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="course-completion">Completed</Label>
              <Input
                id="course-completion"
                type="date"
                value={completionDate}
                onChange={(e) => setCompletionDate(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="course-tags">Tags</Label>
            <Input
              id="course-tags"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="Comma-separated, e.g. react, typescript"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="course-notes">Notes</Label>
            <Textarea
              id="course-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any additional notes..."
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="course-cert-url">Certificate URL</Label>
            <Input
              id="course-cert-url"
              type="url"
              value={certificateUrl}
              onChange={(e) => setCertificateUrl(e.target.value)}
              placeholder="https://..."
            />
          </div>

          {availableSkills.length > 0 && (
            <div className="space-y-2">
              <Label>Linked Skills</Label>
              <div className="flex max-h-32 flex-wrap gap-2 overflow-y-auto rounded-lg border p-2">
                {availableSkills.map((skill) => (
                  <button
                    key={skill.id}
                    type="button"
                    onClick={() => toggleSkill(skill.id)}
                    className={`rounded-md px-2 py-0.5 text-xs font-medium transition-colors ${
                      selectedSkillIds.has(skill.id)
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:bg-muted/80"
                    }`}
                  >
                    {skill.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {availableCertifications.length > 0 && (
            <div className="space-y-2">
              <Label>Linked Certifications</Label>
              <div className="flex max-h-32 flex-wrap gap-2 overflow-y-auto rounded-lg border p-2">
                {availableCertifications.map((cert) => (
                  <button
                    key={cert.id}
                    type="button"
                    onClick={() => toggleCert(cert.id)}
                    className={`rounded-md px-2 py-0.5 text-xs font-medium transition-colors ${
                      selectedCertIds.has(cert.id)
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:bg-muted/80"
                    }`}
                  >
                    {cert.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancel
            </DialogClose>
            <Button type="submit" disabled={loading}>
              {loading
                ? "Saving..."
                : isEditing
                  ? "Update Course"
                  : "Create Course"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
