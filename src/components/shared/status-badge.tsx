import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

const statusConfig: Record<string, { label: string; className: string; variant: "default" | "secondary" | "outline" | "destructive" }> = {
  not_started: { label: "Not Started", className: "", variant: "secondary" },
  planned: { label: "Planned", className: "", variant: "secondary" },
  in_progress: { label: "In Progress", className: "bg-blue-500/15 text-blue-600 dark:text-blue-400", variant: "secondary" },
  studying: { label: "Studying", className: "bg-blue-500/15 text-blue-600 dark:text-blue-400", variant: "secondary" },
  scheduled: { label: "Scheduled", className: "bg-blue-500/15 text-blue-600 dark:text-blue-400", variant: "secondary" },
  completed: { label: "Completed", className: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400", variant: "secondary" },
  passed: { label: "Passed", className: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400", variant: "secondary" },
  on_hold: { label: "On Hold", className: "", variant: "destructive" },
  dropped: { label: "Dropped", className: "", variant: "destructive" },
  failed: { label: "Failed", className: "", variant: "destructive" },
  expired: { label: "Expired", className: "", variant: "destructive" },
}

interface StatusBadgeProps {
  status: string
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status] ?? {
    label: status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    className: "",
    variant: "secondary" as const,
  }

  return (
    <Badge
      variant={config.variant}
      className={cn(config.className, className)}
    >
      {config.label}
    </Badge>
  )
}
