import { Plus } from "lucide-react"

import { getSkills, getSkillCategories } from "@/lib/services/skills"
import { PageHeader } from "@/components/shared/page-header"
import { Button } from "@/components/ui/button"

import { SkillsContent } from "./skills-content"

function serializeDate(d: Date | null | undefined): string | null {
  return d ? d.toISOString() : null
}

export default async function SkillsPage() {
  const [skills, categories] = await Promise.all([
    getSkills(),
    getSkillCategories(),
  ])

  const serializedSkills = skills.map((s) => ({
    id: s.id,
    name: s.name,
    description: s.description,
    categoryId: s.categoryId,
    progress: s.progress,
    confidence: s.confidence,
    status: s.status,
    priority: s.priority,
    notes: s.notes,
    targetDate: serializeDate(s.targetDate),
    createdAt: s.createdAt.toISOString(),
    updatedAt: s.updatedAt.toISOString(),
    category: {
      id: s.category.id,
      name: s.category.name,
      color: s.category.color,
    },
    courses: s.courses.map((c) => ({
      course: { id: c.course.id, title: c.course.title },
    })),
  }))

  const serializedCategories = categories.map((c) => ({
    id: c.id,
    name: c.name,
    color: c.color,
    _count: c._count,
  }))

  return (
    <div className="space-y-6">
      <PageHeader
        title="Skills & Roadmap"
        description="Track your technical skills, set goals, and monitor your learning progress."
        action={
          <Button data-add-skill>
            <Plus className="size-4" data-icon="inline-start" />
            Add Skill
          </Button>
        }
      />
      <SkillsContent
        skills={serializedSkills}
        categories={serializedCategories}
      />
    </div>
  )
}
