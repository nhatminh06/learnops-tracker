"use client"

import {
  BookOpen,
  Target,
  Award,
  FolderGit2,
  TrendingUp,
  Activity,
} from "lucide-react"
import { StatCard } from "@/components/shared/stat-card"
import type { DashboardStats } from "@/types"

interface OverviewStatsProps {
  stats: DashboardStats
}

export function OverviewStats({ stats }: OverviewStatsProps) {
  const items = [
    {
      title: "Total Skills",
      value: stats.totalSkills,
      description:
        stats.completedSkills + stats.activeSkills === 0
          ? "All not started — pick where to begin"
          : `${stats.completedSkills} completed, ${stats.activeSkills} active`,
      icon: Target,
    },
    {
      title: "Completed Courses",
      value: stats.completedCourses,
      description:
        stats.totalCourses === 0
          ? "No courses yet"
          : stats.completedCourses === 0
            ? `${stats.totalCourses} on your roadmap`
            : `${stats.totalCourses} total`,
      icon: BookOpen,
    },
    {
      title: "Active Certifications",
      value: stats.activeCerts,
      description:
        stats.totalCerts === 0
          ? "No certifications yet"
          : `${stats.passedCerts} passed of ${stats.totalCerts}`,
      icon: Award,
    },
    {
      title: "Completed Projects",
      value: stats.completedProjects,
      description:
        stats.totalProjects === 0
          ? "No projects yet"
          : stats.completedProjects === 0
            ? `${stats.totalProjects} on your roadmap`
            : `${stats.totalProjects} total`,
      icon: FolderGit2,
    },
    {
      title: "Active Courses",
      value: stats.activeCourses,
      description:
        stats.activeCourses === 0
          ? "None in progress yet"
          : "Currently in progress",
      icon: Activity,
    },
    {
      title: "Overall Progress",
      value: `${stats.overallProgress}%`,
      description:
        stats.overallProgress === 0
          ? "Complete items to move the needle"
          : "Across completed items",
      icon: TrendingUp,
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <StatCard
          key={item.title}
          title={item.title}
          value={item.value}
          description={item.description}
          icon={item.icon}
        />
      ))}
    </div>
  )
}
