import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Recommendation } from "@/types";

interface NextKubernetesActionsCardProps {
  recommendations: Recommendation[];
}

const priorityClass: Record<Recommendation["priority"], string> = {
  critical: "border-destructive/40 bg-destructive/5",
  high: "border-orange-500/30 bg-orange-500/5",
  medium: "border-muted",
  low: "border-muted",
};

export function NextKubernetesActionsCard({ recommendations }: NextKubernetesActionsCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div>
          <CardTitle className="text-lg">Next Kubernetes Actions</CardTitle>
          <p className="text-sm text-muted-foreground">
            From the recommendation engine (Kubernetes path rules)
          </p>
        </div>
        <Link
          href="/recommendations"
          className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-primary hover:underline"
        >
          All
          <ArrowRight className="size-3" />
        </Link>
      </CardHeader>
      <CardContent className="space-y-3">
        {recommendations.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No Kubernetes-specific recommendations right now. Examples: strengthen containers before KCNA,
            improve networking before CKA, or complete a small cluster deployment lab.
          </p>
        ) : (
          recommendations.map((r) => (
            <div
              key={r.id}
              className={`rounded-lg border p-3 text-sm ${priorityClass[r.priority]}`}
            >
              <p className="font-medium leading-snug">{r.title}</p>
              <p className="mt-1 text-muted-foreground leading-relaxed">{r.explanation}</p>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
