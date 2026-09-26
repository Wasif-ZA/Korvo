export function SkeletonCard() {
  return (
    <div
      aria-hidden="true"
      className="space-y-4 rounded-xl border border-border-card bg-surface p-6 animate-pulse"
    >
      <div className="h-5 w-48 rounded bg-border/40" />
      <div className="h-4 w-32 rounded bg-border/30" />
      <div className="h-4 w-full rounded bg-border/20" />
      <div className="h-4 w-3/4 rounded bg-border/20" />
    </div>
  );
}
