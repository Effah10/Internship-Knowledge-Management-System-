import Link from "next/link";
import type { AdminInsightCounts } from "@/services/admin-insights.service";

type AdminAIInsightsProps = {
  counts: AdminInsightCounts | null;
  summary: string | null;
  failed: boolean;
};

const STAT_ITEMS: {
  key: keyof AdminInsightCounts;
  label: string;
}[] = [
  { key: "knowledgeArticles", label: "Articles" },
  { key: "templates", label: "Templates" },
  { key: "experiences", label: "Experiences" },
  { key: "announcements", label: "News" },
  { key: "companies", label: "Companies" },
  { key: "resourceSubmissionsPending", label: "Pending" },
];

export function AdminAIInsightsCard({ counts, summary, failed }: AdminAIInsightsProps) {
  const showFallback = failed || !counts || !summary;

  return (
    <section
      className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_12px_40px_rgba(0,77,38,0.06)] sm:p-8"
      aria-labelledby="admin-ai-insights-heading"
    >
      <div className="flex flex-col gap-4 border-b border-slate-200/80 pb-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-green">
            I-KNOW
          </p>
          <h2
            id="admin-ai-insights-heading"
            className="mt-1 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl"
          >
            AI Insights (I-KNOW)
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Intelligent snapshot of your knowledge base — refreshed from live data.
          </p>
        </div>
        <Link
          href="/admin/insights"
          className="inline-flex shrink-0 items-center justify-center rounded-xl bg-portal-green px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-white shadow-md shadow-portal-green/20 transition hover:bg-portal-green-dark sm:text-[11px]"
        >
          View analytics
        </Link>
      </div>

      {showFallback ? (
        <p className="mt-5 text-sm leading-relaxed text-slate-600">
          Unable to generate insights at the moment.
        </p>
      ) : (
        <>
          <p className="mt-5 text-sm leading-relaxed text-slate-700">{summary}</p>
          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {STAT_ITEMS.map(({ key, label }) => (
              <div
                key={key}
                className="rounded-xl border border-slate-200/90 bg-[#f8fafc] px-3 py-3 text-center"
              >
                <dt className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                  {label}
                </dt>
                <dd className="mt-1 text-lg font-extrabold tabular-nums text-slate-900">
                  {counts?.[key] ?? 0}
                </dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </section>
  );
}
