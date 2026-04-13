"use client"

import { formatDistanceToNow } from "date-fns"
import {
  BookOpen,
  Target,
  Award,
  FolderGit2,
  GitBranch,
  Clock,
  Activity as ActivityIcon,
} from "lucide-react"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type { LucideIcon } from "lucide-react"

interface ActivityItem {
  id: string
  type: string
  entityName?: string | null
  description?: string | null
  date: string
  hoursSpent?: number | null
}

interface RecentActivityProps {
  activities: ActivityItem[]
}

const typeIcons: Record<string, LucideIcon> = {
  study: BookOpen,
  skill_update: Target,
  cert_prep: Award,
  project: FolderGit2,
  github: GitBranch,
  course: BookOpen,
}

export function RecentActivity({ activities }: RecentActivityProps) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ActivityIcon className="size-4" />
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 space-y-3">
        {activities.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No activity logged yet. Start learning!
          </p>
        ) : (
          activities.map((a) => {
            const Icon = typeIcons[a.type] ?? Clock
            return (
              <div
                key={a.id}
                className="flex items-start gap-3 rounded-lg border p-3"
              >
                <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md bg-muted">
                  <Icon className="size-3.5 text-muted-foreground" />
                </div>
                <div className="flex-1 space-y-0.5">
                  <p className="text-sm font-medium leading-snug">
                    {a.entityName ?? a.description ?? a.type.replace(/_/g, " ")}
                  </p>
                  {a.description && a.entityName && (
                    <p className="text-xs text-muted-foreground line-clamp-1">
                      {a.description}
                    </p>
                  )}
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>
                      {formatDistanceToNow(new Date(a.date), {
                        addSuffix: true,
                      })}
                    </span>
                    {a.hoursSpent != null && a.hoursSpent > 0 && (
                      <>
                        <span className="text-border">·</span>
                        <span>{a.hoursSpent}h</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )
          })
        )}
      </CardContent>
    </Card>
  )
}
