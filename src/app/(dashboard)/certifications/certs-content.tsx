"use client"

import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import { format, differenceInDays } from "date-fns"
import { toast } from "sonner"
import {
  Search,
  Award,
  Plus,
  Pencil,
  Trash2,
  Calendar,
  DollarSign,
  ExternalLink,
  AlertTriangle,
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
import { CertificationForm } from "@/components/forms/certification-form"
import { deleteCertification } from "@/lib/services/certifications"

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
  projects: { project: { id: string; title: string } }[]
}

interface CertsContentProps {
  certifications: Certification[]
  skills: Skill[]
  courses: Course[]
  projects: { id: string; title: string }[]
}

const levelLabels: Record<string, string> = {
  foundational: "Foundational",
  associate: "Associate",
  professional: "Professional",
  expert: "Expert",
  specialty: "Specialty",
}

const ALL_VALUE = "__all__"

export function CertsContent({
  certifications,
  skills,
  courses,
  projects,
}: CertsContentProps) {
  const router = useRouter()
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState(ALL_VALUE)
  const [providerFilter, setProviderFilter] = useState(ALL_VALUE)
  const [formOpen, setFormOpen] = useState(false)
  const [editingCert, setEditingCert] = useState<Certification | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Certification | null>(null)

  const providers = useMemo(() => {
    const set = new Set<string>()
    certifications.forEach((c) => {
      if (c.provider) set.add(c.provider)
    })
    return Array.from(set).sort()
  }, [certifications])

  const filtered = useMemo(() => {
    return certifications.filter((cert) => {
      if (
        search &&
        !cert.name.toLowerCase().includes(search.toLowerCase()) &&
        !cert.provider?.toLowerCase().includes(search.toLowerCase())
      ) {
        return false
      }
      if (statusFilter !== ALL_VALUE && cert.status !== statusFilter) return false
      if (providerFilter !== ALL_VALUE && cert.provider !== providerFilter) return false
      return true
    })
  }, [certifications, search, statusFilter, providerFilter])

  function handleEdit(cert: Certification) {
    setEditingCert(cert)
    setFormOpen(true)
  }

  function handleAdd() {
    setEditingCert(null)
    setFormOpen(true)
  }

  async function handleDelete() {
    if (!deleteTarget) return
    try {
      await deleteCertification(deleteTarget.id)
      toast.success("Certification deleted")
      router.refresh()
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete"
      )
    }
  }

  function getExamCountdown(cert: Certification) {
    const dateStr = cert.examDate || cert.targetDate
    if (!dateStr) return null
    const days = differenceInDays(new Date(dateStr), new Date())
    return days
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Certifications"
        description="Track your certification goals, exam dates, and study progress."
        action={
          <Button onClick={handleAdd}>
            <Plus />
            Add Certification
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search certifications..."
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
              <SelectItem value="not_started">Not started</SelectItem>
              <SelectItem value="planned">Planned</SelectItem>
              <SelectItem value="studying">Studying</SelectItem>
              <SelectItem value="scheduled">Scheduled</SelectItem>
              <SelectItem value="passed">Passed</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
              <SelectItem value="expired">Expired</SelectItem>
            </SelectContent>
          </Select>
          {providers.length > 0 && (
            <Select value={providerFilter} onValueChange={(v) => setProviderFilter(v ?? "")}>
              <SelectTrigger>
                <SelectValue placeholder="Provider" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_VALUE}>All Providers</SelectItem>
                {providers.map((p) => (
                  <SelectItem key={p} value={p}>
                    {p}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No certifications found"
          description={
            certifications.length === 0
              ? "Add your first certification to start tracking your progress."
              : "Try adjusting your filters to find what you're looking for."
          }
          action={
            certifications.length === 0 ? (
              <Button onClick={handleAdd}>Add Certification</Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((cert) => {
            const countdown = getExamCountdown(cert)
            const isUrgent =
              countdown !== null && countdown >= 0 && countdown <= 30 &&
              cert.status !== "passed" && cert.status !== "failed" && cert.status !== "expired"

            return (
              <Card
                key={cert.id}
                className={
                  isUrgent
                    ? "ring-2 ring-amber-400/60 dark:ring-amber-500/40"
                    : ""
                }
              >
                <CardContent className="p-6 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold leading-snug truncate">
                        {cert.name}
                      </h3>
                      {cert.provider && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {cert.provider}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => handleEdit(cert)}
                      >
                        <Pencil />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => setDeleteTarget(cert)}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <StatusBadge status={cert.status} />
                    {cert.level && (
                      <Badge variant="outline">
                        {levelLabels[cert.level] ?? cert.level}
                      </Badge>
                    )}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Readiness</span>
                      <span className="tabular-nums">{cert.readiness}%</span>
                    </div>
                    <Progress value={cert.readiness} />
                  </div>

                  <div className="space-y-1 text-xs text-muted-foreground">
                    {cert.examDate && (
                      <div className="flex items-center gap-1.5">
                        <Calendar className="size-3" />
                        <span>
                          Exam: {format(new Date(cert.examDate), "MMM d, yyyy")}
                          {countdown !== null && countdown >= 0 && (
                            <span
                              className={
                                isUrgent
                                  ? "ml-1 font-medium text-amber-600 dark:text-amber-400"
                                  : "ml-1"
                              }
                            >
                              ({countdown}d left)
                            </span>
                          )}
                        </span>
                      </div>
                    )}
                    {!cert.examDate && cert.targetDate && (
                      <div className="flex items-center gap-1.5">
                        <Calendar className="size-3" />
                        <span>
                          Target:{" "}
                          {format(new Date(cert.targetDate), "MMM d, yyyy")}
                          {countdown !== null && countdown >= 0 && (
                            <span
                              className={
                                isUrgent
                                  ? "ml-1 font-medium text-amber-600 dark:text-amber-400"
                                  : "ml-1"
                              }
                            >
                              ({countdown}d left)
                            </span>
                          )}
                        </span>
                      </div>
                    )}
                    {cert.cost != null && cert.cost > 0 && (
                      <div className="flex items-center gap-1.5">
                        <DollarSign className="size-3" />
                        <span>${cert.cost}</span>
                      </div>
                    )}
                    {isUrgent && (
                      <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-medium">
                        <AlertTriangle className="size-3" />
                        <span>Exam approaching!</span>
                      </div>
                    )}
                    {cert.proofUrl && (
                      <a
                        href={cert.proofUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-primary hover:underline"
                      >
                        <ExternalLink className="size-3" />
                        Proof
                      </a>
                    )}
                  </div>

                  {cert.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {cert.skills.map((s) => (
                        <Badge key={s.skill.id} variant="secondary" className="text-[10px]">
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

      <CertificationForm
        key={editingCert?.id ?? "new"}
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open)
          if (!open) setEditingCert(null)
        }}
        certification={editingCert}
        skills={skills}
        courses={courses}
        projects={projects}
      />

      <DeleteDialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        title="Delete Certification"
        description={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        onConfirm={handleDelete}
      />
    </div>
  )
}
