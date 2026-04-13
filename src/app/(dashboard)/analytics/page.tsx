import { format, subDays } from "date-fns"

import { getProgressScores } from "@/lib/scoring"
import { getCourses } from "@/lib/services/courses"
import { getCertifications } from "@/lib/services/certifications"
import { getProjects } from "@/lib/services/projects"
import { getRecentActivity } from "@/lib/services/dashboard"
import { PageHeader } from "@/components/shared/page-header"
import { AnalyticsContent } from "./analytics-content"

import type { ProgressScores } from "@/types"

export default async function AnalyticsPage() {
  const [scores, courses, certifications, projects, recentActivity] = await Promise.all([
    getProgressScores().catch(
      (): ProgressScores => ({
        overall: 0,
        skills: 0,
        courses: 0,
        projects: 0,
        certifications: 0,
        byCategory: {},
      })
    ),
    getCourses().catch(() => []),
    getCertifications().catch(() => []),
    getProjects().catch(() => []),
    getRecentActivity(100).catch(() => []),
  ])

  // Skill progress by category
  const categoryProgress = Object.entries(scores.byCategory).map(
    ([name, progress]) => ({ name, progress })
  )

  // Course completion breakdown
  const courseStatusCounts = {
    not_started: courses.filter((c) => c.status === "not_started").length,
    in_progress: courses.filter((c) => c.status === "in_progress").length,
    completed: courses.filter((c) => c.status === "completed").length,
  }

  // Certification readiness
  const certReadiness = certifications.map((c) => ({
    name: c.name.length > 20 ? c.name.slice(0, 20) + "…" : c.name,
    readiness: c.readiness,
    status: c.status,
  }))

  // Activity over last 30 days grouped by day
  const now = new Date()
  const thirtyDaysAgo = subDays(now, 30)
  const activityByDay: Record<string, number> = {}
  for (let i = 29; i >= 0; i--) {
    activityByDay[format(subDays(now, i), "MMM d")] = 0
  }
  for (const activity of recentActivity) {
    const actDate = new Date(activity.date)
    if (actDate >= thirtyDaysAgo) {
      const key = format(actDate, "MMM d")
      if (key in activityByDay) {
        activityByDay[key]++
      }
    }
  }
  const activityOverTime = Object.entries(activityByDay).map(
    ([date, count]) => ({ date, count })
  )

  // Projects by status
  const projectStatusCounts = {
    planned: projects.filter((p) => p.status === "planned").length,
    in_progress: projects.filter((p) => p.status === "in_progress").length,
    completed: projects.filter((p) => p.status === "completed").length,
    on_hold: projects.filter((p) => p.status === "on_hold").length,
  }

  // Overall progress breakdown for radar
  const radarData = [
    { dimension: "Skills", value: scores.skills },
    { dimension: "Courses", value: scores.courses },
    { dimension: "Projects", value: scores.projects },
    { dimension: "Certifications", value: scores.certifications },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        description="Visualize your learning progress across all dimensions"
      />
      <AnalyticsContent
        categoryProgress={categoryProgress}
        courseStatusCounts={courseStatusCounts}
        certReadiness={certReadiness}
        activityOverTime={activityOverTime}
        projectStatusCounts={projectStatusCounts}
        radarData={radarData}
      />
    </div>
  )
}
