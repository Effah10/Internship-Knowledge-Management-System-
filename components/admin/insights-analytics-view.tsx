import type { AdminInsightCounts } from "@/services/admin-insights.service";

type Props = {
  counts: AdminInsightCounts;
  summary: string | null;
};

const BAR_ROWS: { key: keyof AdminInsightCounts; label: string }[] = [
  { key: "knowledgeArticles", label: "Knowledge articles" },
  { key: "templates", label: "Templates" },
  { key: "experiences", label: "Experiences" },
  { key: "announcements", label: "Announcements" },
  { key: "companies", label: "Companies" },
  { key: "resourceSubmissionsPending", label: "Pending submissions" },
];

const DONUT_COLORS = [
  "#0d5c36",
  "#14804a",
  "#1fa05e",
  "#2eb870",
  "#3dcc82",
  "#5fd99a",
] as const;

function buildConicGradient(counts: AdminInsightCounts): { gradient: string; total: number } {
  const entries = BAR_ROWS.map((row, i) => ({
    value: counts[row.key],
    color: DONUT_COLORS[i % DONUT_COLORS.length],
  }));
  const total = entries.reduce((s, e) => s + e.value, 0);
  if (total === 0) {
    return {
      gradient: "conic-gradient(#e2e8f0 0% 100%)",
      total: 0,
    };
  }
  let acc = 0;
  const stops: string[] = [];
  for (const e of entries) {
    const pct = (e.value / total) * 100;
    const start = acc;
    acc += pct;
    stops.push(`${e.color} ${start}% ${acc}%`);
  }
  return { gradient: `conic-gradient(${stops.join(", ")})`, total };
}

export function InsightsAnalyticsView({ counts, summary }: Props) {
  const max = Math.max(
    ...BAR_ROWS.map((r) => counts[r.key]),
    1,
  );
  const { gradient, total } = buildConicGradient(counts);

  return (
    <div className="space-y-8">
      {summary ? (
        <p className="max-w-3xl text-sm leading-relaxed text-slate-700">{summary}</p>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_12px_40px_rgba(0,77,38,0.05)]">
          <h3 className="text-sm font-extrabold tracking-tight text-slate-900">
            Content volume by module
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Relative scale — largest category fills the bar track.
          </p>
          <ul className="mt-6 space-y-4" aria-label="Module volumes">
            {BAR_ROWS.map((row) => {
              const v = counts[row.key];
              const pct = Math.round((v / max) * 100);
              return (
                <li key={row.key}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-medium text-slate-700">{row.label}</span>
                    <span className="tabular-nums text-slate-500">{v}</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-portal-green to-[#1fa05e] transition-[width] duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_12px_40px_rgba(0,77,38,0.05)]">
          <h3 className="text-sm font-extrabold tracking-tight text-slate-900">
            Distribution across modules
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Share of total items across all tracked modules.
          </p>
          <div className="mt-8 flex flex-col items-center gap-8 sm:flex-row sm:items-start sm:justify-center sm:gap-10">
            <div
              className="relative h-44 w-44 shrink-0"
              role="img"
              aria-label="Distribution donut chart"
            >
              <div
                className="h-full w-full rounded-full shadow-inner"
                style={{ background: gradient }}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-white shadow-[0_2px_12px_rgba(0,0,0,0.06)]">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Total
                  </span>
                  <span className="text-2xl font-extrabold tabular-nums text-slate-900">
                    {total}
                  </span>
                </div>
              </div>
            </div>
            <ul className="grid w-full max-w-xs gap-2 text-xs sm:py-2">
              {BAR_ROWS.map((row, i) => (
                <li key={row.key} className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-sm"
                    style={{
                      backgroundColor: DONUT_COLORS[i % DONUT_COLORS.length],
                    }}
                  />
                  <span className="flex-1 text-slate-600">{row.label}</span>
                  <span className="tabular-nums font-semibold text-slate-800">
                    {total > 0 ? Math.round((counts[row.key] / total) * 100) : 0}%
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
