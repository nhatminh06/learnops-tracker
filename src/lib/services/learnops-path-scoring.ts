/** Safe average for 0–100 style inputs; returns 0 when empty or non-finite. */
export function safeAveragePercent(values: number[]): number {
  const valid = values.filter((n) => Number.isFinite(n));
  if (valid.length === 0) return 0;
  const sum = valid.reduce((a, b) => a + b, 0);
  const avg = sum / valid.length;
  if (!Number.isFinite(avg)) return 0;
  return Math.round(Math.min(100, Math.max(0, avg)));
}

export function safeIntPercent(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.round(Math.min(100, Math.max(0, n)));
}
