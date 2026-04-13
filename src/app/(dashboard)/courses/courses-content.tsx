"use client"

import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Search, Pencil, Trash2, BookOpen } from "lucide-react"
import { format } from "date-fns"

import { deleteCourse } from "@/lib/services/courses"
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
import { StatusBadge } from "@/components/shared/status-badge"
import { EmptyState } from "@/components/shared/empty-state"
import { DeleteDialog } from "@/components/shared/delete-dialog"
import { CourseForm } from "@/components/forms/course-form"

interface SerializedCourse {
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
  createdAt: string
  updatedAt: string
  skills: Array<{ skill: { id: string; name: string } }>
  certifications: Array<{ cert: { id: string; name: string } }>
}

interface AvailableSkill {
  id: string
  name: string
  categoryId: string
}

interface AvailableCert {
  id: string
  name: string
}

interface CoursesContentProps {
  courses: SerializedCourse[]
  skills: AvailableSkill[]
  certifications: AvailableCert[]
}

const difficultyColors: Record<string, string> = {
  beginner: "bg-green-500/15 text-green-600 dark:text-green-400",
  intermediate: "bg-blue-500/15 text-blue-600 dark:text-blue-400",
  advanced: "bg-purple-500/15 text-purple-600 dark:text-purple-400",
  expert: "bg-red-500/15 text-red-600 dark:text-red-400",
}

export function CoursesContent({
  courses,
  skills,
  certifications,
}: CoursesContentProps) {
  const router = useRouter()

  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [providerFilter, setProviderFilter] = useState("all")
  const [categoryFilter, setCategoryFilter] = useState("all")

  const [formOpen, setFormOpen] = useState(false)
  const [editingCourse, setEditingCourse] =
    useState<SerializedCourse | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deletingCourse, setDeletingCourse] =
    useState<SerializedCourse | null>(null)

  const providers = useMemo(() => {
    const set = new Set<string>()
    courses.forEach((c) => {
      if (c.provider) set.add(c.provider)
    })
    return [...set].sort()
  }, [courses])

  const categories = useMemo(() => {
    const set = new Set<string>()
    courses.forEach((c) => {
      if (c.category) set.add(c.category)
    })
    return [...set].sort()
  }, [courses])

  const filtered = useMemo(() => {
    return courses.filter((c) => {
      if (search) {
        const q = search.toLowerCase()
        if (
          !c.title.toLowerCase().includes(q) &&
          !c.provider?.toLowerCase().includes(q) &&
          !c.notes?.toLowerCase().includes(q)
        )
          return false
      }
      if (statusFilter !== "all" && c.status !== statusFilter) return false
      if (providerFilter !== "all" && c.provider !== providerFilter)
        return false
      if (categoryFilter !== "all" && c.category !== categoryFilter)
        return false
      return true
    })
  }, [courses, search, statusFilter, providerFilter, categoryFilter])

  function openCreate() {
    setEditingCourse(null)
    setFormOpen(true)
  }

  function openEdit(course: SerializedCourse) {
    setEditingCourse(course)
    setFormOpen(true)
  }

  function openDelete(course: SerializedCourse) {
    setDeletingCourse(course)
    setDeleteOpen(true)
  }

  async function handleDelete() {
    if (!deletingCourse) return
    try {
      await deleteCourse(deletingCourse.id)
      toast.success("Course deleted successfully")
      router.refresh()
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete course"
      )
    }
  }

  const addBtn =
    typeof document !== "undefined"
      ? document.querySelector("[data-add-course]")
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
            placeholder="Search courses..."
            className="pl-8"
          />
        </div>
        {providers.length > 0 && (
          <Select value={providerFilter} onValueChange={(v) => setProviderFilter(v ?? "")}>
            <SelectTrigger>
              <SelectValue placeholder="Provider" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Providers</SelectItem>
              {providers.map((p) => (
                <SelectItem key={p} value={p}>
                  {p}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v ?? "")}>
          <SelectTrigger>
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="not_started">Not Started</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="dropped">Dropped</SelectItem>
          </SelectContent>
        </Select>
        {categories.length > 0 && (
          <Select value={categoryFilter} onValueChange={(v) => setCategoryFilter(v ?? "")}>
            <SelectTrigger>
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {/* Course cards */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses found"
          description={
            courses.length === 0
              ? "Start your learning journey by adding your first course."
              : "Try adjusting your filters to find what you're looking for."
          }
          action={
            courses.length === 0 ? (
              <Button onClick={openCreate}>Add Your First Course</Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((course) => (
            <Card key={course.id} size="sm">
              <CardContent className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {course.title}
                    </p>
                    {course.provider && (
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {course.provider}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => openEdit(course)}
                    >
                      <Pencil className="size-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => openDelete(course)}
                    >
                      <Trash2 className="size-3" />
                    </Button>
                  </div>
                </div>

                <Progress value={course.progress}>
                  <span className="text-xs text-muted-foreground">
                    Progress
                  </span>
                  <span className="ml-auto text-xs tabular-nums text-muted-foreground">
                    {course.progress}%
                  </span>
                </Progress>

                <div className="flex flex-wrap items-center gap-1.5">
                  <StatusBadge status={course.status} />
                  <Badge
                    variant="secondary"
                    className={difficultyColors[course.difficulty] ?? ""}
                  >
                    {course.difficulty}
                  </Badge>
                  {course.category && (
                    <Badge variant="outline" className="text-[10px]">
                      {course.category}
                    </Badge>
                  )}
                </div>

                {(course.startDate || course.targetDate) && (
                  <div className="flex gap-3 text-[11px] text-muted-foreground">
                    {course.startDate && (
                      <span>
                        Start:{" "}
                        {format(new Date(course.startDate), "MMM d, yyyy")}
                      </span>
                    )}
                    {course.targetDate && (
                      <span>
                        Target:{" "}
                        {format(new Date(course.targetDate), "MMM d, yyyy")}
                      </span>
                    )}
                  </div>
                )}

                {course.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {course.skills.map((cs) => (
                      <Badge
                        key={cs.skill.id}
                        variant="secondary"
                        className="text-[10px]"
                      >
                        {cs.skill.name}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Course form dialog */}
      <CourseForm
        key={editingCourse?.id ?? "new"}
        course={editingCourse ?? undefined}
        availableSkills={skills}
        availableCertifications={certifications}
        open={formOpen}
        onOpenChange={setFormOpen}
      />

      {/* Delete confirmation */}
      <DeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Course"
        description={`Are you sure you want to delete "${deletingCourse?.title}"? This action cannot be undone.`}
        onConfirm={handleDelete}
      />
    </>
  )
}
