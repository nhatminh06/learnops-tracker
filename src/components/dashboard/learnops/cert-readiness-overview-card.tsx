import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

function safePercent(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.min(100, Math.max(0, Math.round(n)));
}

interface CertReadinessOverviewCardProps {
  certificationName: string;
  readiness: number;
}

/** Single-cert readiness bar using stored DB readiness (derived from skills, courses, linked projects). */
export function CertReadinessOverviewCard({
  certificationName,
  readiness,
}: CertReadinessOverviewCardProps) {
  const v = safePercent(readiness);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Certification Readiness</CardTitle>
        <p className="text-sm text-muted-foreground">{certificationName}</p>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Combined readiness</span>
          <span className="tabular-nums">{v}%</span>
        </div>
        <Progress value={v} className="h-2" />
      </CardContent>
    </Card>
  );
}
