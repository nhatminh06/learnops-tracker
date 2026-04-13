import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface LearnOpsSkillCoverageItem {
  id: string;
  name: string;
  status: string;
  progress: number;
}

interface LearnOpsSkillCoverageCardProps {
  title: string;
  description: string;
  not_started: LearnOpsSkillCoverageItem[];
  in_progress: LearnOpsSkillCoverageItem[];
  completed: LearnOpsSkillCoverageItem[];
}

function SkillList({
  title,
  items,
}: {
  title: string;
  items: LearnOpsSkillCoverageItem[];
}) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {title} ({items.length})
      </p>
      {items.length === 0 ? (
        <p className="text-xs text-muted-foreground">None — add or link skills in the database to populate this path.</p>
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

export function LearnOpsSkillCoverageCard({
  title,
  description,
  not_started,
  in_progress,
  completed,
}: LearnOpsSkillCoverageCardProps) {
  const total = not_started.length + in_progress.length + completed.length;
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
        <p className="text-sm text-muted-foreground">{description}</p>
        {total === 0 ? (
          <p className="text-xs text-muted-foreground">
            No coverage skills found yet. Run seed or link skills to this path.
          </p>
        ) : null}
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-3">
        <SkillList title="Not started" items={not_started} />
        <SkillList title="In progress" items={in_progress} />
        <SkillList title="Completed" items={completed} />
      </CardContent>
    </Card>
  );
}
