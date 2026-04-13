import { Plus } from "lucide-react"

import { getCourses } from "@/lib/services/courses"
import { getSkills } from "@/lib/services/skills"
import { getCertifications } from "@/lib/services/certifications"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"

import { CoursesContent } from "./courses-content"

function serializeDate(d: Date | null | undefined): string | null {
  return d ? d.toISOString() : null
}

export default async function CoursesPage() {
  const [courses, skills, certifications] = await Promise.all([
    getCourses(),
    getSkills(),
    getCertifications(),
  ])

  const serializedCourses = courses.map((c) => ({
    id: c.id,
    title: c.title,
    provider: c.provider,
    url: c.url,
    category: c.category,
    phase: c.phase,
    languageFocus: c.languageFocus,
    difficulty: c.difficulty,
    status: c.status,
    progress: c.progress,
    startDate: serializeDate(c.startDate),
    targetDate: serializeDate(c.targetDate),
    completionDate: serializeDate(c.completionDate),
    estimatedHours: c.estimatedHours,
    tags: c.tags,
    notes: c.notes,
    certificateUrl: c.certificateUrl,
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
    skills: c.skills.map((cs) => ({
      skill: { id: cs.skill.id, name: cs.skill.name },
    })),
    certifications: c.certifications.map((cc) => ({
      cert: { id: cc.cert.id, name: cc.cert.name },
    })),
  }))

  const serializedSkills = skills.map((s) => ({
    id: s.id,
    name: s.name,
    categoryId: s.categoryId,
  }))

  const serializedCerts = certifications.map((c) => ({
    id: c.id,
    name: c.name,
  }))

  return (
    <div className="space-y-6">
      <PageHeader
        title="Courses"
        description="Manage your learning courses and track completion progress."
        action={
          <Button data-add-course>
            <Plus className="size-4" data-icon="inline-start" />
            Add Course
          </Button>
        }
      />
      <CoursesContent
        courses={serializedCourses}
        skills={serializedSkills}
        certifications={serializedCerts}
      />
    </div>
  )
}
