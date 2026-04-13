"use client"

import { useState, useMemo } from "react"
import {
  AlertTriangle,
  ArrowUpCircle,
  Info,
  ChevronDown,
  Sparkles,
  Filter,
} from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { EmptyState } from "@/components/shared/empty-state"

import type { Recommendation, Priority } from "@/types"

const PRIORITY_ORDER: Record<Priority, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
}

const PRIORITY_CONFIG: Record<
  Priority,
  { color: string; border: string; icon: typeof AlertTriangle; label: string }
> = {
  critical: {
    color: "bg-red-500/15 text-red-600 dark:text-red-400",
    border: "border-l-red-500",
    icon: AlertTriangle,
    label: "Critical",
  },
  high: {
    color: "bg-orange-500/15 text-orange-600 dark:text-orange-400",
    border: "border-l-orange-500",
    icon: ArrowUpCircle,
    label: "High",
  },
  medium: {
    color: "bg-blue-500/15 text-blue-600 dark:text-blue-400",
    border: "border-l-blue-500",
    icon: Info,
    label: "Medium",
  },
  low: {
    color: "bg-gray-500/15 text-gray-600 dark:text-gray-400",
    border: "border-l-gray-500",
    icon: ChevronDown,
    label: "Low",
  },
}

interface RecommendationsContentProps {
  recommendations: Recommendation[]
}

export function RecommendationsContent({
  recommendations,
}: RecommendationsContentProps) {
  const [priorityFilter, setPriorityFilter] = useState<string>("all")
  const [categoryFilter, setCategoryFilter] = useState<string>("all")

  const categories = useMemo(() => {
    const set = new Set(recommendations.map((r) => r.category))
    return Array.from(set).sort()
  }, [recommendations])

  const filtered = useMemo(() => {
    let result = [...recommendations]

    if (priorityFilter !== "all") {
      result = result.filter((r) => r.priority === priorityFilter)
    }
    if (categoryFilter !== "all") {
      result = result.filter((r) => r.category === categoryFilter)
    }

    result.sort(
      (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
    )

    return result
  }, [recommendations, priorityFilter, categoryFilter])

  if (recommendations.length === 0) {
    return (
      <EmptyState
        icon={Sparkles}
        title="You're on track!"
        description="No recommendations right now. Keep up the great work with your learning journey."
      />
    )
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <Filter className="size-4 text-muted-foreground" />
          <Select value={priorityFilter} onValueChange={(v) => setPriorityFilter(v ?? "")}>
            <SelectTrigger size="sm">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priorities</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Select value={categoryFilter} onValueChange={(v) => setCategoryFilter(v ?? "")}>
          <SelectTrigger size="sm">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <span className="ml-auto text-sm text-muted-foreground">
          {filtered.length} recommendation{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Recommendation Cards */}
      {filtered.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-sm text-muted-foreground">
            No recommendations match the selected filters.
          </p>
          <Button
            variant="ghost"
            size="sm"
            className="mt-2"
            onClick={() => {
              setPriorityFilter("all")
              setCategoryFilter("all")
            }}
          >
            Clear filters
          </Button>
        </div>
      ) : (
        <div className="grid gap-3">
          {filtered.map((rec) => {
            const config = PRIORITY_CONFIG[rec.priority]
            const Icon = config.icon

            return (
              <Card
                key={rec.id}
                className={`border-l-4 ${config.border}`}
              >
                <CardContent className="flex gap-3 p-4">
                  <div className="mt-0.5 shrink-0">
                    <Icon className="size-5 text-muted-foreground" />
                  </div>
                  <div className="flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold">{rec.title}</h3>
                      <Badge variant="secondary" className={config.color}>
                        {config.label}
                      </Badge>
                      <Badge variant="outline">
                        {rec.category.charAt(0).toUpperCase() +
                          rec.category.slice(1)}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {rec.explanation}
                    </p>
                    {rec.actionType && (
                      <p className="text-xs text-muted-foreground">
                        Action:{" "}
                        <span className="font-medium text-foreground">
                          {rec.actionType.replace(/_/g, " ")}
                        </span>
                        {rec.entityType && (
                          <> &middot; {rec.entityType}</>
                        )}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
