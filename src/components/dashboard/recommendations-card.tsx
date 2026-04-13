"use client"

import Link from "next/link"
import { ArrowRight, Lightbulb } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { cn } from "@/lib/utils"
import type { Recommendation } from "@/types"

interface RecommendationsCardProps {
  recommendations: Recommendation[]
}

const priorityStyles: Record<string, string> = {
  critical:
    "bg-red-500/15 text-red-600 dark:text-red-400",
  high:
    "bg-orange-500/15 text-orange-600 dark:text-orange-400",
  medium:
    "bg-blue-500/15 text-blue-600 dark:text-blue-400",
  low:
    "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
}

export function RecommendationsCard({
  recommendations,
}: RecommendationsCardProps) {
  const top = recommendations.slice(0, 5)

  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lightbulb className="size-4" />
          Recommendations
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 space-y-3">
        {top.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No recommendations right now. Keep up the good work!
          </p>
        ) : (
          top.map((rec) => (
            <div
              key={rec.id}
              className="flex flex-col gap-1 rounded-lg border p-3"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-medium leading-snug">
                  {rec.title}
                </p>
                <Badge
                  variant="secondary"
                  className={cn(
                    "shrink-0 capitalize",
                    priorityStyles[rec.priority]
                  )}
                >
                  {rec.priority}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground line-clamp-2">
                {rec.explanation}
              </p>
              <Badge variant="outline" className="mt-1 w-fit text-[10px]">
                {rec.category}
              </Badge>
            </div>
          ))
        )}
      </CardContent>
      {recommendations.length > 5 && (
        <CardFooter>
          <Link
            href="/recommendations"
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            View all recommendations
            <ArrowRight className="size-3" />
          </Link>
        </CardFooter>
      )}
    </Card>
  )
}
