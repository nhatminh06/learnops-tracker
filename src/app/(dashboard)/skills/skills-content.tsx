"use client"

import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  Search,
  LayoutGrid,
  List,
  Pencil,
  Trash2,
  Brain,
} from "lucide-react"

import { deleteSkill } from "@/lib/services/skills"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { StatusBadge } from "@/components/shared/status-badge"
import { EmptyState } from "@/components/shared/empty-state"
import { DeleteDialog } from "@/components/shared/delete-dialog"
import { SkillForm } from "@/components/forms/skill-form"

interface SerializedSkill {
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
  createdAt: string
  updatedAt: string
  category: { id: string; name: string; color: string | null }
  courses: Array<{ course: { id: string; title: string } }>
}

interface SerializedCategory {
  id: string
  name: string
  color: string | null
  _count: { skills: number }
}

interface SkillsContentProps {
  skills: SerializedSkill[]
  categories: SerializedCategory[]
}

const priorityColors: Record<string, string> = {
  low: "bg-slate-500/15 text-slate-600 dark:text-slate-400",
  medium: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  high: "bg-orange-500/15 text-orange-600 dark:text-orange-400",
  critical: "bg-red-500/15 text-red-600 dark:text-red-400",
}

export function SkillsContent({ skills, categories }: SkillsContentProps) {
  const router = useRouter()

  const [search, setSearch] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [view, setView] = useState<"card" | "list">("card")

  const [formOpen, setFormOpen] = useState(false)
  const [editingSkill, setEditingSkill] = useState<SerializedSkill | null>(
    null
  )
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deletingSkill, setDeletingSkill] = useState<SerializedSkill | null>(
    null
  )

  const filtered = useMemo(() => {
    return skills.filter((s) => {
      if (search) {
        const q = search.toLowerCase()
        if (
          !s.name.toLowerCase().includes(q) &&
          !s.description?.toLowerCase().includes(q)
        )
          return false
      }
      if (categoryFilter !== "all" && s.categoryId !== categoryFilter)
        return false
      if (statusFilter !== "all" && s.status !== statusFilter) return false
      return true
    })
  }, [skills, search, categoryFilter, statusFilter])

  function openCreate() {
    setEditingSkill(null)
    setFormOpen(true)
  }

  function openEdit(skill: SerializedSkill) {
    setEditingSkill(skill)
    setFormOpen(true)
  }

  function openDelete(skill: SerializedSkill) {
    setDeletingSkill(skill)
    setDeleteOpen(true)
  }

  async function handleDelete() {
    if (!deletingSkill) return
    try {
      await deleteSkill(deletingSkill.id)
      toast.success("Skill deleted successfully")
      router.refresh()
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete skill"
      )
    }
  }

  // Wire up the PageHeader "Add Skill" button
  const addBtn =
    typeof document !== "undefined"
      ? document.querySelector("[data-add-skill]")
      : null
  if (addBtn && !(addBtn as HTMLElement).dataset.bound) {
    ;(addBtn as HTMLElement).dataset.bound = "1"
    addBtn.addEventListener("click", openCreate)
  }

  return (
    <>
      {/* Filter bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search skills..."
            className="pl-8"
          />
        </div>
        <Select value={categoryFilter} onValueChange={(v) => setCategoryFilter(v ?? "")}>
          <SelectTrigger>
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v ?? "")}>
          <SelectTrigger>
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="not_started">Not Started</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex gap-1">
          <Button
            variant={view === "card" ? "secondary" : "ghost"}
            size="icon"
            onClick={() => setView("card")}
          >
            <LayoutGrid className="size-4" />
          </Button>
          <Button
            variant={view === "list" ? "secondary" : "ghost"}
            size="icon"
            onClick={() => setView("list")}
          >
            <List className="size-4" />
          </Button>
        </div>
      </div>

      {/* Content */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Brain}
          title="No skills found"
          description={
            skills.length === 0
              ? "Start building your skill roadmap by adding your first skill."
              : "Try adjusting your filters to find what you're looking for."
          }
          action={
            skills.length === 0 ? (
              <Button onClick={openCreate}>Add Your First Skill</Button>
            ) : undefined
          }
        />
      ) : view === "card" ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((skill) => (
            <Card key={skill.id} size="sm">
              <CardContent className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {skill.name}
                    </p>
                    <Badge variant="outline" className="mt-1 text-[10px]">
                      {skill.category.name}
                    </Badge>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => openEdit(skill)}
                    >
                      <Pencil className="size-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => openDelete(skill)}
                    >
                      <Trash2 className="size-3" />
                    </Button>
                  </div>
                </div>

                <Progress value={skill.progress}>
                  <span className="text-xs text-muted-foreground">
                    Progress
                  </span>
                  <span className="ml-auto text-xs tabular-nums text-muted-foreground">
                    {skill.progress}%
                  </span>
                </Progress>

                <div className="flex flex-wrap items-center gap-1.5">
                  <StatusBadge status={skill.status} />
                  <Badge
                    variant="secondary"
                    className={priorityColors[skill.priority] ?? ""}
                  >
                    {skill.priority}
                  </Badge>
                  <span className="ml-auto text-xs tabular-nums text-muted-foreground">
                    Conf. {skill.confidence}%
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Progress</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Confidence</TableHead>
              <TableHead className="w-20" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((skill) => (
              <TableRow key={skill.id}>
                <TableCell className="font-medium">{skill.name}</TableCell>
                <TableCell>
                  <Badge variant="outline" className="text-[10px]">
                    {skill.category.name}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-16 rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${skill.progress}%` }}
                      />
                    </div>
                    <span className="text-xs tabular-nums text-muted-foreground">
                      {skill.progress}%
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <StatusBadge status={skill.status} />
                </TableCell>
                <TableCell>
                  <Badge
                    variant="secondary"
                    className={priorityColors[skill.priority] ?? ""}
                  >
                    {skill.priority}
                  </Badge>
                </TableCell>
                <TableCell className="tabular-nums">
                  {skill.confidence}%
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => openEdit(skill)}
                    >
                      <Pencil className="size-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => openDelete(skill)}
                    >
                      <Trash2 className="size-3" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {/* Skill form dialog */}
      <SkillForm
        key={editingSkill?.id ?? "new"}
        skill={editingSkill ?? undefined}
        categories={categories}
        open={formOpen}
        onOpenChange={setFormOpen}
      />

      {/* Delete confirmation */}
      <DeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Skill"
        description={`Are you sure you want to delete "${deletingSkill?.name}"? This action cannot be undone.`}
        onConfirm={handleDelete}
      />
    </>
  )
}
