import { getProjects } from "@/lib/services/projects"
import { getGitHubRepoSuggestionsForProjects } from "@/lib/services/github-repo-matching"
import { getSkills } from "@/lib/services/skills"
import { getCourses } from "@/lib/services/courses"
import { getCertifications } from "@/lib/services/certifications"
import type { GitHubRepoSuggestion } from "@/types"
import { ProjectsContent } from "./projects-content"

export default async function ProjectsPage() {
  const [projects, skills, courses, certifications, suggestions] = await Promise.all([
    getProjects(),
    getSkills(),
    getCourses(),
    getCertifications(),
    getGitHubRepoSuggestionsForProjects().catch(() => []),
  ])

  const suggestionByProjectId: Record<string, GitHubRepoSuggestion> = {}
  for (const s of suggestions) {
    suggestionByProjectId[s.projectId] = s
  }

  const serializedProjects = projects.map((p) => ({
    ...p,
    startDate: p.startDate?.toISOString() ?? null,
    completionDate: p.completionDate?.toISOString() ?? null,
    githubLastUpdatedAt: p.githubLastUpdatedAt?.toISOString() ?? null,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
    skills: p.skills.map((s) => ({
      skill: { id: s.skill.id, name: s.skill.name },
    })),
    courses: p.courses.map((cs) => ({
      course: { id: cs.course.id, title: cs.course.title },
    })),
    certifications: p.certifications.map((pc) => ({
      cert: { id: pc.cert.id, name: pc.cert.name },
    })),
  }))

  const serializedSkills = skills.map((s) => ({ id: s.id, name: s.name }))
  const serializedCourses = courses.map((c) => ({ id: c.id, title: c.title }))
  const serializedCerts = certifications.map((c) => ({ id: c.id, name: c.name }))

  return (
    <ProjectsContent
      projects={serializedProjects}
      skills={serializedSkills}
      courses={serializedCourses}
      certifications={serializedCerts}
      suggestionByProjectId={suggestionByProjectId}
    />
  )
}
