import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

import type { PathCertRow } from "@/lib/services/learnops-kubernetes-dashboard";

function safePercent(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.min(100, Math.max(0, Math.round(n)));
}

interface TerraformCertificationCardProps {
  cert: PathCertRow | null;
}

export function TerraformCertificationCard({ cert }: TerraformCertificationCardProps) {
  const readiness = safePercent(cert?.readiness ?? 0);
  const progress = safePercent(cert?.progress ?? 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Terraform Certification</CardTitle>
        <p className="text-sm text-muted-foreground">HashiCorp Terraform Associate track</p>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        {!cert ? (
          <p className="text-sm text-muted-foreground">No Terraform path certification found in the database.</p>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium leading-snug">{cert.name}</span>
              <Badge variant="outline" className="capitalize text-xs">
                {cert.status.replace(/_/g, " ")}
              </Badge>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Progress</span>
                <span className="tabular-nums">{progress}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Readiness score</span>
                <span className="tabular-nums">{readiness}%</span>
              </div>
              <Progress value={readiness} className="h-2" />
              {readiness === 0 && progress === 0 && (
                <p className="text-xs text-muted-foreground">
                  Starting at 0% — update linked Terraform skills, courses, or labs to raise readiness.
                </p>
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
