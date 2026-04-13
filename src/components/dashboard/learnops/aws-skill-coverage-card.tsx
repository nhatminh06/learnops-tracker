import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import type { AwsSkillCoverageRow } from "@/lib/services/learnops-aws-dashboard";

interface AwsSkillCoverageCardProps {
  not_started: AwsSkillCoverageRow[];
  in_progress: AwsSkillCoverageRow[];
  completed: AwsSkillCoverageRow[];
}

function SkillList({
  title,
  items,
}: {
  title: string;
  items: AwsSkillCoverageRow[];
}) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {title} ({items.length})
      </p>
      {items.length === 0 ? (
        <p className="text-xs text-muted-foreground">None</p>
      ) : (
        <ul className="max-h-36 space-y-1 overflow-y-auto text-sm">
          {items.map((s) => (
            <li key={s.id} className="flex justify-between gap-2 rounded border bg-muted/30 px-2 py-1">
              <span className="leading-snug">{s.name}</span>
              <span className="shrink-0 tabular-nums text-muted-foreground">{s.progress}%</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function AwsSkillCoverageCard({
  not_started,
  in_progress,
  completed,
}: AwsSkillCoverageCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">AWS Skill Coverage</CardTitle>
        <p className="text-sm text-muted-foreground">
          Skills linked to AWS certifications on your path, grouped by status
        </p>
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-3">
        <SkillList title="Not started" items={not_started} />
        <SkillList title="In progress" items={in_progress} />
        <SkillList title="Completed" items={completed} />
      </CardContent>
    </Card>
  );
}
