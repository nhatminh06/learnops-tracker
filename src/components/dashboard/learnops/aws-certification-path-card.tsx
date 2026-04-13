import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

import type { AwsPathCertRow } from "@/lib/services/learnops-aws-dashboard";

interface AwsCertificationPathCardProps {
  certs: AwsPathCertRow[];
}

const levelLabel: Record<string, string> = {
  foundational: "Foundation",
  associate: "Associate",
  professional: "Professional",
};

export function AwsCertificationPathCard({ certs }: AwsCertificationPathCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">AWS Certification Path</CardTitle>
        <p className="text-sm text-muted-foreground">
          Foundation → Associate → Professional (readiness from linked skills, courses, and
          linked projects)
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="rounded-md border bg-muted/40 px-2 py-1">Foundation</span>
          <span aria-hidden>→</span>
          <span className="rounded-md border bg-muted/40 px-2 py-1">Associate</span>
          <span aria-hidden>→</span>
          <span className="rounded-md border bg-muted/40 px-2 py-1">Professional</span>
        </div>

        <ol className="space-y-3">
          {certs.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No AWS path certifications in the database yet.
            </p>
          ) : (
            certs.map((c) => (
              <li
                key={c.id}
                className={cn(
                  "flex flex-col gap-2 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between",
                  c.isPrimaryTarget && "border-primary/60 bg-primary/5"
                )}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium leading-snug">{c.name}</span>
                    {c.isPrimaryTarget && (
                      <Badge variant="default" className="text-xs">
                        Current target
                      </Badge>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                    {c.level && (
                      <span>{levelLabel[c.level] ?? c.level}</span>
                    )}
                    <span>Readiness {c.readiness}%</span>
                    <span className="capitalize">Status {c.status.replace(/_/g, " ")}</span>
                  </div>
                </div>
              </li>
            ))
          )}
        </ol>
      </CardContent>
    </Card>
  );
}
