import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

import type { AwsPathCertRow } from "@/lib/services/learnops-aws-dashboard";

function safePercent(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.min(100, Math.max(0, Math.round(n)));
}

interface AwsCurrentGoalCardProps {
  primary: AwsPathCertRow | null;
  next: AwsPathCertRow | null;
  primaryReadiness: number;
}

export function AwsCurrentGoalCard({
  primary,
  next,
  primaryReadiness,
}: AwsCurrentGoalCardProps) {
  const readiness = safePercent(primaryReadiness);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Current AWS Goal</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <div>
          <p className="text-muted-foreground">Active certification</p>
          <p className="font-medium leading-snug">
            {primary?.name ?? "—"}
          </p>
        </div>
        <div>
          <p className="text-muted-foreground">Next in path</p>
          <p className="font-medium leading-snug">
            {next?.name ?? "—"}
          </p>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Readiness</span>
            <span className="tabular-nums">{readiness}%</span>
          </div>
          <Progress value={readiness} className="h-2" />
        </div>
      </CardContent>
    </Card>
  );
}
