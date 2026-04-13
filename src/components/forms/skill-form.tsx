"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { createSkill, updateSkill } from "@/lib/services/skills"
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

interface SkillFormCategory {
  id: string
  name: string
}

interface SkillFormData {
  id: string
  name: string
  description: string | null
  categoryId: string
  progress: number
  confidence: number
  status: string
  priority: string
  notes: string | null
  targetDate: string | null
}

interface SkillFormProps {
  skill?: SkillFormData
  categories: SkillFormCategory[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
}

export function SkillForm({
  skill,
  categories,
  open,
  onOpenChange,
  onSuccess,
}: SkillFormProps) {
  const router = useRouter()
  const isEditing = !!skill

  const [name, setName] = useState(skill?.name ?? "")
  const [categoryId, setCategoryId] = useState(skill?.categoryId ?? "")
  const [description, setDescription] = useState(skill?.description ?? "")
  const [progress, setProgress] = useState(skill?.progress ?? 0)
  const [confidence, setConfidence] = useState(skill?.confidence ?? 0)
  const [status, setStatus] = useState(skill?.status ?? "not_started")
  const [priority, setPriority] = useState(skill?.priority ?? "medium")
  const [notes, setNotes] = useState(skill?.notes ?? "")
  const [targetDate, setTargetDate] = useState(
    skill?.targetDate ? skill.targetDate.split("T")[0] : ""
  )
  const [loading, setLoading] = useState(false)

  function resetForm() {
    if (!isEditing) {
      setName("")
      setCategoryId("")
      setDescription("")
      setProgress(0)
      setConfidence(0)
      setStatus("not_started")
      setPriority("medium")
      setNotes("")
      setTargetDate("")
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) {
      toast.error("Skill name is required")
      return
    }
    if (!categoryId) {
      toast.error("Please select a category")
      return
    }

    setLoading(true)
    try {
      const data = {
        name: name.trim(),
        categoryId,
        description: description.trim() || undefined,
        progress,
        confidence,
        status,
        priority,
        notes: notes.trim() || undefined,
        targetDate: targetDate || undefined,
      }

      if (isEditing) {
        await updateSkill(skill.id, data)
        toast.success("Skill updated successfully")
      } else {
        await createSkill(data)
        toast.success("Skill created successfully")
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
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Skill" : "Add Skill"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update the details for this skill."
              : "Add a new skill to track your progress."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="skill-name">Name *</Label>
            <Input
              id="skill-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. TypeScript, Docker, React"
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Category *</Label>
            <Select value={categoryId} onValueChange={(v) => setCategoryId(v ?? "")}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="skill-desc">Description</Label>
            <Textarea
              id="skill-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of this skill..."
              rows={2}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="skill-progress">
                Progress ({progress}%)
              </Label>
              <Input
                id="skill-progress"
                type="range"
                min={0}
                max={100}
                value={progress}
                onChange={(e) => setProgress(Number(e.target.value))}
                className="h-8 cursor-pointer px-0"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="skill-confidence">
                Confidence ({confidence}%)
              </Label>
              <Input
                id="skill-confidence"
                type="range"
                min={0}
                max={100}
                value={confidence}
                onChange={(e) => setConfidence(Number(e.target.value))}
                className="h-8 cursor-pointer px-0"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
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
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select value={priority} onValueChange={(v) => setPriority(v ?? "")}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="skill-target">Target Date</Label>
            <Input
              id="skill-target"
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="skill-notes">Notes</Label>
            <Textarea
              id="skill-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any additional notes..."
              rows={2}
            />
          </div>

          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancel
            </DialogClose>
            <Button type="submit" disabled={loading}>
              {loading
                ? "Saving..."
                : isEditing
                  ? "Update Skill"
                  : "Create Skill"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
