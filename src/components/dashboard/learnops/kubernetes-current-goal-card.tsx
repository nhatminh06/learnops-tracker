import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

import type { PathCertRow } from "@/lib/services/learnops-kubernetes-dashboard";

function safePercent(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.min(100, Math.max(0, Math.round(n)));
}

interface KubernetesCurrentGoalCardProps {
  primary: PathCertRow | null;
  primaryReadiness: number;
  relatedCourses: Array<{ id: string; title: string; progress: number; status: string }>;
  relatedProjects: Array<{ id: string; title: string; completeness: number; status: string }>;
}

export function KubernetesCurrentGoalCard({
  primary,
  primaryReadiness,
  relatedCourses,
  relatedProjects,
}: KubernetesCurrentGoalCardProps) {
  const readiness = safePercent(primaryReadiness);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Current Kubernetes Goal</CardTitle>
        <p className="text-sm text-muted-foreground">
          Target certification, readiness, and linked courses or labs
        </p>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <div>
          <p className="text-muted-foreground">Current target certification</p>
          <p className="font-medium leading-snug">{primary?.name ?? "—"}</p>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Readiness</span>
            <span className="tabular-nums">{readiness}%</span>
          </div>
          <Progress value={readiness} className="h-2" />
          {readiness === 0 && (
            <p className="text-xs text-muted-foreground">
              At 0% by design until you record skill, course, or project progress toward this cert.
            </p>
          )}
        </div>
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Related courses
          </p>
          {relatedCourses.length === 0 ? (
            <p className="text-xs text-muted-foreground">None linked yet.</p>
          ) : (
            <ul className="space-y-1 text-xs">
              {relatedCourses.map((c) => (
                <li key={c.id} className="flex justify-between gap-2 rounded border bg-muted/30 px-2 py-1">
                  <span className="leading-snug">{c.title}</span>
                  <span className="shrink-0 tabular-nums text-muted-foreground">{c.progress}%</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Related labs / projects
          </p>
          {relatedProjects.length === 0 ? (
            <p className="text-xs text-muted-foreground">None linked yet.</p>
          ) : (
            <ul className="space-y-1 text-xs">
              {relatedProjects.map((p) => (
                <li key={p.id} className="flex justify-between gap-2 rounded border bg-muted/30 px-2 py-1">
                  <span className="leading-snug">{p.title}</span>
                  <span className="shrink-0 tabular-nums text-muted-foreground">{p.completeness}%</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
