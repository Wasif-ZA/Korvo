interface ResearchCardProps {
  background: string | null;
  askThis: string | null;
  mentionThis: string | null;
}

const ROWS: Array<{ key: keyof ResearchCardProps; label: string }> = [
  { key: "background", label: "Background" },
  { key: "mentionThis", label: "Mention this" },
  { key: "askThis", label: "Ask this" },
];

export function ResearchCard(props: ResearchCardProps) {
  const rows = ROWS.filter((r) => props[r.key]);

  if (rows.length === 0) {
    return (
      <p className="text-sm text-text-muted">
        No research found for this contact yet.
      </p>
    );
  }

  return (
    <dl className="space-y-4 rounded-xl border border-border-card bg-surface p-6">
      {rows.map((r) => (
        <div key={r.key} className="space-y-1">
          <dt className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-accent">
            {r.label}
          </dt>
          <dd className="text-sm leading-relaxed text-text-body">
            {props[r.key]}
          </dd>
        </div>
      ))}
    </dl>
  );
}
