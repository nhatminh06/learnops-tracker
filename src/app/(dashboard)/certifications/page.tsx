import { getCertifications } from "@/lib/services/certifications"
import { getSkills } from "@/lib/services/skills"
import { getCourses } from "@/lib/services/courses"
import { getProjects } from "@/lib/services/projects"
import { CertsContent } from "./certs-content"

export default async function CertificationsPage() {
  const [certifications, skills, courses, projects] = await Promise.all([
    getCertifications(),
    getSkills(),
    getCourses(),
    getProjects(),
  ])

  const serializedCerts = certifications.map((c) => ({
    ...c,
    targetDate: c.targetDate?.toISOString() ?? null,
    examDate: c.examDate?.toISOString() ?? null,
    expirationDate: c.expirationDate?.toISOString() ?? null,
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
    skills: c.skills.map((s) => ({
      skill: { id: s.skill.id, name: s.skill.name },
    })),
    courses: c.courses.map((cs) => ({
      course: { id: cs.course.id, title: cs.course.title },
    })),
    projects: c.projects.map((p) => ({
      project: { id: p.project.id, title: p.project.title },
    })),
  }))

  const serializedSkills = skills.map((s) => ({ id: s.id, name: s.name }))
  const serializedCourses = courses.map((c) => ({ id: c.id, title: c.title }))
  const serializedProjects = projects.map((p) => ({ id: p.id, title: p.title }))

  return (
    <CertsContent
      certifications={serializedCerts}
      skills={serializedSkills}
      courses={serializedCourses}
      projects={serializedProjects}
    />
  )
}
