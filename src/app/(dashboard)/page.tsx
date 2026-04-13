import { differenceInCalendarDays, subDays, format } from "date-fns"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

import {
  getDashboardStats,
  getRecentActivity,
  getUpcomingDeadlines,
} from "@/lib/services/dashboard"
import { getProgressScores } from "@/lib/scoring"
import { generateRecommendations } from "@/lib/recommendations"
import { getCourses } from "@/lib/services/courses"
import { getProjects } from "@/lib/services/projects"
import { getLearnOpsAwsDashboardData } from "@/lib/services/learnops-aws-dashboard"
import { getLearnOpsKubernetesDashboardData } from "@/lib/services/learnops-kubernetes-dashboard"
import { getLearnOpsTerraformDashboardData } from "@/lib/services/learnops-terraform-dashboard"

import { PageHeader } from "@/components/shared/page-header"
import { ProgressRing } from "@/components/shared/progress-ring"
import { StatusBadge } from "@/components/shared/status-badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

import { OverviewStats } from "@/components/dashboard/overview-stats"
import { CategoryChart } from "@/components/dashboard/category-chart"
import { ActivityChart } from "@/components/dashboard/activity-chart"
import { RecommendationsCard } from "@/components/dashboard/recommendations-card"
import { UpcomingDeadlines } from "@/components/dashboard/upcoming-deadlines"
import { RecentActivity } from "@/components/dashboard/recent-activity"
import { AwsCertificationPathCard } from "@/components/dashboard/learnops/aws-certification-path-card"
import { AwsCurrentGoalCard } from "@/components/dashboard/learnops/aws-current-goal-card"
import { CertReadinessOverviewCard } from "@/components/dashboard/learnops/cert-readiness-overview-card"
import { AwsSkillCoverageCard } from "@/components/dashboard/learnops/aws-skill-coverage-card"
import { NextAwsActionsCard } from "@/components/dashboard/learnops/next-aws-actions-card"
import { CoursesCertOverviewCard } from "@/components/dashboard/learnops/courses-cert-overview-card"
import { KubernetesCertificationPathCard } from "@/components/dashboard/learnops/kubernetes-certification-path-card"
import { KubernetesCurrentGoalCard } from "@/components/dashboard/learnops/kubernetes-current-goal-card"
import { LearnOpsSkillCoverageCard } from "@/components/dashboard/learnops/learnops-skill-coverage-card"
import { NextKubernetesActionsCard } from "@/components/dashboard/learnops/next-kubernetes-actions-card"
import { TerraformCertificationCard } from "@/components/dashboard/learnops/terraform-certification-card"
import { TerraformInfraLabsCard } from "@/components/dashboard/learnops/terraform-infra-labs-card"
import { NextTerraformActionsCard } from "@/components/dashboard/learnops/next-terraform-actions-card"

import type { DashboardStats, ProgressScores, Recommendation } from "@/types"

async function fetchDashboardData() {
  const [
    stats,
    scores,
    recommendations,
    recentActivity,
    deadlinesRaw,
    courses,
    projects,
    learnOpsAws,
    learnOpsK8s,
    learnOpsTerraform,
  ] = await Promise.all([
      getDashboardStats().catch(
        (): DashboardStats => ({
          totalSkills: 0,
          activeSkills: 0,
          completedSkills: 0,
          totalCourses: 0,
          activeCourses: 0,
          completedCourses: 0,
          totalCerts: 0,
          activeCerts: 0,
          passedCerts: 0,
          totalProjects: 0,
          completedProjects: 0,
          activeProjects: 0,
          overallProgress: 0,
        })
      ),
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
      generateRecommendations().catch((): Recommendation[] => []),
      getRecentActivity(10).catch(() => []),
      getUpcomingDeadlines().catch(() => ({ certifications: [], courses: [] })),
      getCourses({ status: "in_progress" }).catch(() => []),
      getProjects({ status: "in_progress" }).catch(() => []),
      getLearnOpsAwsDashboardData().catch(() => ({
        awsPathCerts: [],
        primaryAwsCert: null,
        nextAwsCert: null,
        primaryReadiness: 0,
        awsSkillCoverage: { not_started: [], in_progress: [], completed: [] },
        coursePhaseSummaries: [],
        currentCoursePhase: null,
        suggestedNextCourse: null,
        activeCertificationTargets: [],
        roadmapCategories: [],
      })),
      getLearnOpsKubernetesDashboardData().catch(() => ({
        pathCerts: [],
        entryCert: null,
        advancedCert: null,
        primaryCert: null,
        primaryReadiness: 0,
        skillCoverage: { not_started: [], in_progress: [], completed: [] },
        relatedCourses: [],
        relatedProjects: [],
      })),
      getLearnOpsTerraformDashboardData().catch(() => ({
        terraformCert: null,
        certReadiness: 0,
        skillCoverage: { not_started: [], in_progress: [], completed: [] },
        infraLabs: [],
      })),
    ])

  return {
    stats,
    scores,
    recommendations,
    recentActivity,
    deadlinesRaw,
    courses,
    projects,
    learnOpsAws,
    learnOpsK8s,
    learnOpsTerraform,
  }
}

function buildWeeklyActivity(
  activities: { date: Date | string; hoursSpent?: number | null }[]
) {
  const days: { label: string; count: number; hours: number }[] = []
  const now = new Date()
  for (let i = 6; i >= 0; i--) {
    const day = subDays(now, i)
    const label = format(day, "EEE")
    const dayStr = format(day, "yyyy-MM-dd")
    const matching = activities.filter(
      (a) => format(new Date(a.date), "yyyy-MM-dd") === dayStr
    )
    days.push({
      label,
      count: matching.length,
      hours: matching.reduce((s, a) => s + (a.hoursSpent ?? 0), 0),
    })
  }
  return days
}

export default async function DashboardPage() {
  const {
    stats,
    scores,
    recommendations,
    recentActivity,
    deadlinesRaw,
    courses,
    projects,
    learnOpsAws,
    learnOpsK8s,
    learnOpsTerraform,
  } = await fetchDashboardData()

  const awsPathRecommendations = recommendations
    .filter((r) => r.category === "aws_path")
    .slice(0, 8)

  const kubernetesPathRecommendations = recommendations
    .filter((r) => r.category === "kubernetes_path")
    .slice(0, 8)

  const terraformPathRecommendations = recommendations
    .filter((r) => r.category === "terraform_path")
    .slice(0, 8)

  const categoryData = Object.entries(scores.byCategory).map(
    ([name, progress]) => ({ name, progress })
  )

  const activityData = buildWeeklyActivity(recentActivity)

  const now = new Date()
  const deadlines = [
    ...deadlinesRaw.certifications.map((c) => ({
      type: "certification" as const,
      name: c.name,
      date: (c.targetDate ?? c.examDate ?? now).toISOString(),
      daysLeft: differenceInCalendarDays(c.targetDate ?? c.examDate ?? now, now),
    })),
    ...deadlinesRaw.courses.map((c) => ({
      type: "course" as const,
      name: c.title,
      date: (c.targetDate ?? now).toISOString(),
      daysLeft: differenceInCalendarDays(c.targetDate ?? now, now),
    })),
  ].sort((a, b) => a.daysLeft - b.daysLeft)

  const serializedActivities = recentActivity.map((a) => ({
    id: a.id,
    type: a.type,
    entityName: a.entityName ?? null,
    description: a.description ?? null,
    date: new Date(a.date).toISOString(),
    hoursSpent: a.hoursSpent ?? null,
  }))

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Your learning command center — track progress, hit deadlines, and stay sharp."
      />

      {/* Row 1: Progress ring + quick stats */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[auto_1fr]">
        <Card className="flex flex-col items-center gap-2 p-6">
          <ProgressRing value={scores.overall} size={140} strokeWidth={10} />
          <p className="text-sm font-medium">Overall Score</p>
          <div className="flex flex-wrap justify-center gap-3 text-xs text-muted-foreground">
            <span>Skills {scores.skills}%</span>
            <span>Courses {scores.courses}%</span>
            <span>Certs {scores.certifications}%</span>
            <span>Projects {scores.projects}%</span>
          </div>
        </Card>
        <OverviewStats stats={stats} />
      </div>

      {/* Row 2: Charts */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <CategoryChart data={categoryData} />
        <ActivityChart data={activityData} />
      </div>

      {/* LearnOps: AWS path + courses/certs overview */}
      <div className="space-y-2">
        <h2 className="text-lg font-semibold tracking-tight">LearnOps</h2>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <AwsCertificationPathCard certs={learnOpsAws.awsPathCerts} />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-1">
            <AwsCurrentGoalCard
              primary={learnOpsAws.primaryAwsCert}
              next={learnOpsAws.nextAwsCert}
              primaryReadiness={learnOpsAws.primaryReadiness}
            />
            {learnOpsAws.primaryAwsCert ? (
              <CertReadinessOverviewCard
                certificationName={learnOpsAws.primaryAwsCert.name}
                readiness={learnOpsAws.primaryReadiness}
              />
            ) : null}
          </div>
        </div>
        <AwsSkillCoverageCard
          not_started={learnOpsAws.awsSkillCoverage.not_started}
          in_progress={learnOpsAws.awsSkillCoverage.in_progress}
          completed={learnOpsAws.awsSkillCoverage.completed}
        />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <NextAwsActionsCard recommendations={awsPathRecommendations} />
          <CoursesCertOverviewCard
            data={{
              currentCoursePhase: learnOpsAws.currentCoursePhase,
              suggestedNextCourse: learnOpsAws.suggestedNextCourse,
              activeCertificationTargets: learnOpsAws.activeCertificationTargets,
              roadmapCategories: learnOpsAws.roadmapCategories,
            }}
          />
        </div>
      </div>

      {/* LearnOps: Kubernetes path */}
      <div className="space-y-2">
        <h2 className="text-lg font-semibold tracking-tight">Kubernetes Path</h2>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <KubernetesCertificationPathCard
            certs={learnOpsK8s.pathCerts}
            entryCert={learnOpsK8s.entryCert}
            advancedCert={learnOpsK8s.advancedCert}
          />
          <KubernetesCurrentGoalCard
            primary={learnOpsK8s.primaryCert}
            primaryReadiness={learnOpsK8s.primaryReadiness}
            relatedCourses={learnOpsK8s.relatedCourses}
            relatedProjects={learnOpsK8s.relatedProjects}
          />
        </div>
        <LearnOpsSkillCoverageCard
          title="Kubernetes Skill Coverage"
          description="Tracked skills for the Kubernetes certification path (seeded at 0% until you update progress)"
          not_started={learnOpsK8s.skillCoverage.not_started}
          in_progress={learnOpsK8s.skillCoverage.in_progress}
          completed={learnOpsK8s.skillCoverage.completed}
        />
        <NextKubernetesActionsCard recommendations={kubernetesPathRecommendations} />
      </div>

      {/* LearnOps: Terraform path */}
      <div className="space-y-2">
        <h2 className="text-lg font-semibold tracking-tight">Terraform Path</h2>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <TerraformCertificationCard cert={learnOpsTerraform.terraformCert} />
          <TerraformInfraLabsCard labs={learnOpsTerraform.infraLabs} />
        </div>
        <LearnOpsSkillCoverageCard
          title="Terraform Skill Coverage"
          description="Terraform Associate skills — readiness aggregates from linked skills, courses, and projects"
          not_started={learnOpsTerraform.skillCoverage.not_started}
          in_progress={learnOpsTerraform.skillCoverage.in_progress}
          completed={learnOpsTerraform.skillCoverage.completed}
        />
        <NextTerraformActionsCard recommendations={terraformPathRecommendations} />
      </div>

      {/* Row 3: Deadlines / Recommendations / Activity */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        <UpcomingDeadlines deadlines={deadlines} />
        <RecommendationsCard recommendations={recommendations} />
        <RecentActivity activities={serializedActivities} />
      </div>

      {/* Row 4: Active Courses + Active Projects */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Active Courses</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {courses.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No active courses. Start one to track your learning.
              </p>
            ) : (
              courses.slice(0, 5).map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-3 rounded-lg border p-3"
                >
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium leading-snug">
                      {c.title}
                    </p>
                    {c.provider && (
                      <p className="text-xs text-muted-foreground">
                        {c.provider}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5">
                      <div className="h-1.5 w-16 rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary transition-all"
                          style={{ width: `${c.progress}%` }}
                        />
                      </div>
                      <span className="text-xs tabular-nums text-muted-foreground">
                        {c.progress}%
                      </span>
                    </div>
                    <StatusBadge status={c.status} />
                  </div>
                </div>
              ))
            )}
            {courses.length > 5 && (
              <Link
                href="/courses"
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                View all courses
                <ArrowRight className="size-3" />
              </Link>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Active Projects</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {projects.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No active projects. Create one to apply your skills.
              </p>
            ) : (
              projects.slice(0, 5).map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-3 rounded-lg border p-3"
                >
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium leading-snug">
                      {p.title}
                    </p>
                    {p.technologies && (
                      <p className="text-xs text-muted-foreground line-clamp-1">
                        {p.technologies}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5">
                      <div className="h-1.5 w-16 rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary transition-all"
                          style={{ width: `${p.completeness}%` }}
                        />
                      </div>
                      <span className="text-xs tabular-nums text-muted-foreground">
                        {p.completeness}%
                      </span>
                    </div>
                    <StatusBadge status={p.status} />
                  </div>
                </div>
              ))
            )}
            {projects.length > 5 && (
              <Link
                href="/projects"
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                View all projects
                <ArrowRight className="size-3" />
              </Link>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
