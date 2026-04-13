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
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  createCertification,
  updateCertification,
} from "@/lib/services/certifications"

interface Skill {
  id: string
  name: string
}

interface Course {
  id: string
  title: string
}

interface ProjectOption {
  id: string
  title: string
}

interface CertificationData {
  id: string
  name: string
  provider: string | null
  level: string | null
  pathGroup: string | null
  pathOrder: number | null
  isPrimaryTarget: boolean
  progress: number
  targetDate: string | null
  examDate: string | null
  status: string
  readiness: number
  cost: number | null
  expirationDate: string | null
  renewalNeeded: boolean
  notes: string | null
  studyResources: string | null
  practiceScore: number | null
  proofUrl: string | null
  skills: { skill: Skill }[]
  courses: { course: Course }[]
  projects: { project: ProjectOption }[]
}

interface CertificationFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  certification?: CertificationData | null
  skills: Skill[]
  courses: Course[]
  projects: ProjectOption[]
}

function toDateInputValue(value: string | null | undefined): string {
  if (!value) return ""
  const d = new Date(value)
  if (isNaN(d.getTime())) return ""
  return d.toISOString().split("T")[0]
}

export function CertificationForm({
  open,
  onOpenChange,
  certification,
  skills,
  courses,
  projects,
}: CertificationFormProps) {
  const router = useRouter()
  const isEdit = !!certification

  const [loading, setLoading] = useState(false)
  const [name, setName] = useState(certification?.name ?? "")
  const [provider, setProvider] = useState(certification?.provider ?? "")
  const [level, setLevel] = useState(certification?.level ?? "")
  const [targetDate, setTargetDate] = useState(
    toDateInputValue(certification?.targetDate)
  )
  const [examDate, setExamDate] = useState(
    toDateInputValue(certification?.examDate)
  )
  const [status, setStatus] = useState(certification?.status ?? "planned")
  const [pathGroup, setPathGroup] = useState(certification?.pathGroup ?? "")
  const [pathOrder, setPathOrder] = useState(
    certification?.pathOrder != null ? String(certification.pathOrder) : ""
  )
  const [isPrimaryTarget, setIsPrimaryTarget] = useState(
    certification?.isPrimaryTarget ?? false
  )
  const [progress, setProgress] = useState(certification?.progress ?? 0)
  const [cost, setCost] = useState(certification?.cost?.toString() ?? "")
  const [expirationDate, setExpirationDate] = useState(
    toDateInputValue(certification?.expirationDate)
  )
  const [renewalNeeded, setRenewalNeeded] = useState(
    certification?.renewalNeeded ?? false
  )
  const [notes, setNotes] = useState(certification?.notes ?? "")
  const [studyResources, setStudyResources] = useState(
    certification?.studyResources ?? ""
  )
  const [practiceScore, setPracticeScore] = useState(
    certification?.practiceScore?.toString() ?? ""
  )
  const [proofUrl, setProofUrl] = useState(certification?.proofUrl ?? "")
  const [selectedSkillIds, setSelectedSkillIds] = useState<string[]>(
    certification?.skills.map((s) => s.skill.id) ?? []
  )
  const [selectedCourseIds, setSelectedCourseIds] = useState<string[]>(
    certification?.courses.map((c) => c.course.id) ?? []
  )
  const [selectedProjectIds, setSelectedProjectIds] = useState<string[]>(
    certification?.projects.map((p) => p.project.id) ?? []
  )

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

  function toggleProject(id: string) {
    setSelectedProjectIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) {
      toast.error("Name is required")
      return
    }

    setLoading(true)
    try {
      const data = {
        name: name.trim(),
        provider: provider.trim() || undefined,
        level: level || undefined,
        pathGroup: pathGroup.trim() || undefined,
        pathOrder:
          pathOrder.trim() === "" || Number.isNaN(parseInt(pathOrder, 10))
            ? null
            : parseInt(pathOrder, 10),
        isPrimaryTarget,
        progress,
        targetDate: targetDate || undefined,
        examDate: examDate || undefined,
        status,
        cost: cost ? parseFloat(cost) : undefined,
        expirationDate: expirationDate || undefined,
        renewalNeeded,
        notes: notes.trim() || undefined,
        studyResources: studyResources.trim() || undefined,
        practiceScore: practiceScore ? parseInt(practiceScore) : undefined,
        proofUrl: proofUrl.trim() || undefined,
        skillIds: selectedSkillIds,
        courseIds: selectedCourseIds,
        projectIds: selectedProjectIds,
      }

      if (isEdit) {
        await updateCertification(certification.id, data)
        toast.success("Certification updated")
      } else {
        await createCertification(data)
        toast.success("Certification created")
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
            {isEdit ? "Edit Certification" : "Add Certification"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update certification details."
              : "Track a new certification goal."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="cert-name">Name *</Label>
            <Input
              id="cert-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="AWS Solutions Architect"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="cert-provider">Provider</Label>
              <Input
                id="cert-provider"
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
                placeholder="AWS"
              />
            </div>
            <div className="space-y-2">
              <Label>Level</Label>
              <Select value={level} onValueChange={(v) => setLevel(v ?? "")}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="foundational">Foundational</SelectItem>
                  <SelectItem value="associate">Associate</SelectItem>
                  <SelectItem value="professional">Professional</SelectItem>
                  <SelectItem value="expert">Expert</SelectItem>
                  <SelectItem value="specialty">Specialty</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={status} onValueChange={(v) => setStatus(v ?? "")}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="not_started">Not started</SelectItem>
                  <SelectItem value="planned">Planned</SelectItem>
                  <SelectItem value="studying">Studying</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="passed">Passed</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                  <SelectItem value="expired">Expired</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="cert-cost">Cost ($)</Label>
              <Input
                id="cert-cost"
                type="number"
                min={0}
                step="0.01"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                placeholder="300"
              />
            </div>
          </div>

          <div className="rounded-md border bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
            Readiness is computed from linked skills, linked courses, and projects linked to this
            certification (stored value: {certification?.readiness ?? 0}%).
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="cert-path-group">Path group</Label>
              <Input
                id="cert-path-group"
                value={pathGroup}
                onChange={(e) => setPathGroup(e.target.value)}
                placeholder="e.g. aws"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cert-path-order">Path order</Label>
              <Input
                id="cert-path-order"
                type="number"
                min={0}
                value={pathOrder}
                onChange={(e) => setPathOrder(e.target.value)}
                placeholder="0 = first in path"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2">
            <div>
              <Label>Primary path target</Label>
              <p className="text-xs text-muted-foreground">
                Highlighted on the dashboard as the current certification goal
              </p>
            </div>
            <Switch checked={isPrimaryTarget} onCheckedChange={setIsPrimaryTarget} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cert-progress-tracker">
              Certification progress ({progress}%)
            </Label>
            <Input
              id="cert-progress-tracker"
              type="range"
              min={0}
              max={100}
              value={progress}
              onChange={(e) => setProgress(parseInt(e.target.value, 10))}
              className="h-8 px-0"
            />
            <p className="text-xs text-muted-foreground">
              Optional manual study tracker; readiness above is computed separately.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="cert-practice">
              Practice Score ({practiceScore || 0}%)
            </Label>
            <Input
              id="cert-practice"
              type="number"
              min={0}
              max={100}
              value={practiceScore}
              onChange={(e) => setPracticeScore(e.target.value)}
              placeholder="0"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="cert-target-date">Target Date</Label>
              <Input
                id="cert-target-date"
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cert-exam-date">Exam Date</Label>
              <Input
                id="cert-exam-date"
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="cert-expiration">Expiration Date</Label>
              <Input
                id="cert-expiration"
                type="date"
                value={expirationDate}
                onChange={(e) => setExpirationDate(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-3 self-end pb-1">
              <Switch
                checked={renewalNeeded}
                onCheckedChange={setRenewalNeeded}
              />
              <Label>Renewal Needed</Label>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="cert-proof-url">Proof URL</Label>
            <Input
              id="cert-proof-url"
              type="url"
              value={proofUrl}
              onChange={(e) => setProofUrl(e.target.value)}
              placeholder="https://..."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cert-notes">Notes</Label>
            <Textarea
              id="cert-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any notes about this certification..."
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="cert-resources">Study Resources</Label>
            <Textarea
              id="cert-resources"
              value={studyResources}
              onChange={(e) => setStudyResources(e.target.value)}
              placeholder="Links, books, practice exams..."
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

          {projects.length > 0 && (
            <div className="space-y-2">
              <Label>Linked projects (evidence for readiness)</Label>
              <ScrollArea className="h-32 rounded-lg border p-2">
                <div className="space-y-1">
                  {projects.map((project) => (
                    <label
                      key={project.id}
                      className="flex items-center gap-2 rounded px-2 py-1 text-sm hover:bg-muted cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedProjectIds.includes(project.id)}
                        onChange={() => toggleProject(project.id)}
                        className="size-3.5 rounded"
                      />
                      {project.title}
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
