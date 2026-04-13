import { format } from "date-fns";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

import type { InfraLabRow } from "@/lib/services/learnops-terraform-dashboard";

interface TerraformInfraLabsCardProps {
  labs: InfraLabRow[];
}

export function TerraformInfraLabsCard({ labs }: TerraformInfraLabsCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Terraform Labs / Infra Tracker</CardTitle>
        <p className="text-sm text-muted-foreground">
          Infrastructure exercises — progress stays local-first and editable in the database
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        {labs.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No Terraform labs yet. Seed data adds starter labs, or create rows in InfraLab with category
            Terraform.
          </p>
        ) : (
          <ul className="space-y-3">
            {labs.map((lab) => (
              <li key={lab.id} className="rounded-lg border p-3 space-y-2">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1 min-w-0">
                    <p className="font-medium leading-snug">{lab.title}</p>
                    <div className="flex flex-wrap gap-1.5 text-[11px] text-muted-foreground">
                      {lab.relatedSkillName && (
                        <Badge variant="secondary" className="text-[10px] font-normal">
                          {lab.relatedSkillName}
                        </Badge>
                      )}
                      {lab.relatedCertName && (
                        <Badge variant="outline" className="text-[10px] font-normal">
                          {lab.relatedCertName}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <Badge variant="outline" className="shrink-0 capitalize text-xs">
                    {lab.status.replace(/_/g, " ")}
                  </Badge>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Progress</span>
                    <span className="tabular-nums">{lab.progress}%</span>
                  </div>
                  <Progress value={lab.progress} className="h-1.5" />
                </div>
                {lab.notes && (
                  <p className="text-xs text-muted-foreground leading-relaxed">{lab.notes}</p>
                )}
                {lab.dateCompleted && (
                  <p className="text-[11px] text-muted-foreground">
                    Completed {format(new Date(lab.dateCompleted), "MMM d, yyyy")}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
