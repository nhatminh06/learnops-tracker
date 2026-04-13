"use client"

import { format } from "date-fns"
import { CalendarClock, Award, BookOpen } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface Deadline {
  type: string
  name: string
  date: string
  daysLeft: number
}

interface UpcomingDeadlinesProps {
  deadlines: Deadline[]
}

function urgencyColor(daysLeft: number): string {
  if (daysLeft < 7) return "bg-red-500/15 text-red-600 dark:text-red-400"
  if (daysLeft < 30)
    return "bg-amber-500/15 text-amber-600 dark:text-amber-400"
  return "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
}

export function UpcomingDeadlines({ deadlines }: UpcomingDeadlinesProps) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CalendarClock className="size-4" />
          Upcoming Deadlines
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 space-y-3">
        {deadlines.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No upcoming deadlines. Set target dates to track progress.
          </p>
        ) : (
          deadlines.map((d, i) => (
            <div
              key={`${d.type}-${d.name}-${i}`}
              className="flex items-start gap-3 rounded-lg border p-3"
            >
              <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md bg-muted">
                {d.type === "certification" ? (
                  <Award className="size-3.5 text-muted-foreground" />
                ) : (
                  <BookOpen className="size-3.5 text-muted-foreground" />
                )}
              </div>
              <div className="flex-1 space-y-1">
                <p className="text-sm font-medium leading-snug">{d.name}</p>
                <p className="text-xs text-muted-foreground">
                  {format(new Date(d.date), "MMM d, yyyy")}
                </p>
              </div>
              <Badge
                variant="secondary"
                className={cn("shrink-0 tabular-nums", urgencyColor(d.daysLeft))}
              >
                {d.daysLeft}d
              </Badge>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}
