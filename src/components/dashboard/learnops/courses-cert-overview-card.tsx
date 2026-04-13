import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

import type { LearnOpsAwsDashboardData } from "@/lib/services/learnops-aws-dashboard";

interface CoursesCertOverviewCardProps {
  data: Pick<
    LearnOpsAwsDashboardData,
    | "currentCoursePhase"
    | "suggestedNextCourse"
    | "activeCertificationTargets"
    | "roadmapCategories"
  >;
}

export function CoursesCertOverviewCard({ data }: CoursesCertOverviewCardProps) {
  const {
    currentCoursePhase,
    suggestedNextCourse,
    activeCertificationTargets,
    roadmapCategories,
  } = data;

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div>
          <CardTitle className="text-lg">Courses + Certifications Overview</CardTitle>
          <p className="text-sm text-muted-foreground">
            Phase focus, active targets, roadmap skill mix, suggested next course
          </p>
        </div>
        <Link
          href="/courses"
          className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          Courses
          <ArrowRight className="size-3" />
        </Link>
      </CardHeader>
      <CardContent className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3 text-sm">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Current course phase
            </p>
            <p className="font-medium">
              {currentCoursePhase ?? "All phases complete or no courses yet"}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Suggested next course
            </p>
            {suggestedNextCourse ? (
              <p className="font-medium leading-snug">{suggestedNextCourse.title}</p>
            ) : (
              <p className="text-muted-foreground">—</p>
            )}
          </div>
        </div>

        <div className="space-y-3 text-sm">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Active certification targets
            </p>
            {activeCertificationTargets.length === 0 ? (
              <p className="text-muted-foreground">—</p>
            ) : (
              <div className="flex flex-wrap gap-2 pt-1">
                {activeCertificationTargets.map((c) => (
                  <Badge key={c.id} variant="secondary" className="font-normal">
                    {c.name}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-2 lg:col-span-2">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Roadmap categories (avg skill progress)
          </p>
          <div className="flex flex-wrap gap-2">
            {roadmapCategories.map((rc) => (
              <span
                key={rc.name}
                className="inline-flex items-center gap-1 rounded-md border bg-muted/30 px-2 py-1 text-xs"
              >
                <span className="font-medium">{rc.name}</span>
                <span className="tabular-nums text-muted-foreground">{rc.avgProgress}%</span>
              </span>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
