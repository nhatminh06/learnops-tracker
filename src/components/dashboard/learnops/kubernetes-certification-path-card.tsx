import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

import type { PathCertRow } from "@/lib/services/learnops-kubernetes-dashboard";

interface KubernetesCertificationPathCardProps {
  certs: PathCertRow[];
  entryCert: PathCertRow | null;
  advancedCert: PathCertRow | null;
}

export function KubernetesCertificationPathCard({
  certs,
  entryCert,
  advancedCert,
}: KubernetesCertificationPathCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Kubernetes Certification Path</CardTitle>
        <p className="text-sm text-muted-foreground">
          KCNA (entry) → CKA (advanced). Readiness comes from linked skills, courses, and projects.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <Badge variant="secondary" className="font-normal">
            Entry: {entryCert?.name ?? "KCNA"}
          </Badge>
          <span aria-hidden>→</span>
          <Badge variant="outline" className="font-normal">
            Advanced: {advancedCert?.name ?? "CKA"}
          </Badge>
        </div>

        <ol className="space-y-3">
          {certs.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No Kubernetes path certifications in the database yet.
            </p>
          ) : (
            certs.map((c) => {
              const isEntry = entryCert?.id === c.id;
              const isAdvanced = advancedCert?.id === c.id && advancedCert?.id !== entryCert?.id;
              return (
                <li
                  key={c.id}
                  className={cn(
                    "flex flex-col gap-2 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between",
                    c.isPrimaryTarget && "border-primary/60 bg-primary/5",
                    isEntry && "border-violet-500/40 bg-violet-500/5",
                    isAdvanced && !isEntry && "border-indigo-500/35 bg-indigo-500/5"
                  )}
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium leading-snug">{c.name}</span>
                      {isEntry && (
                        <Badge variant="secondary" className="text-xs">
                          Entry point
                        </Badge>
                      )}
                      {isAdvanced && (
                        <Badge variant="outline" className="text-xs">
                          Advanced goal
                        </Badge>
                      )}
                      {c.isPrimaryTarget && (
                        <Badge variant="default" className="text-xs">
                          Current target
                        </Badge>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                      {c.level && <span className="capitalize">{c.level}</span>}
                      <span>Readiness {c.readiness}%</span>
                      <span className="capitalize">Status {c.status.replace(/_/g, " ")}</span>
                    </div>
                  </div>
                </li>
              );
            })
          )}
        </ol>
      </CardContent>
    </Card>
  );
}
