import Link from "next/link";
import type { AdminInsightCounts } from "@/services/admin-insights.service";

type AdminAIInsightsProps = {
  counts: AdminInsightCounts | null;
  summary: string | null;
  failed: boolean;
};

export function AdminAIInsightsCard({ counts, summary, failed }: AdminAIInsightsProps) {
  const showFallback = failed || !counts || !summary;
  const totalKnowledge =
    (counts?.knowledgeArticles ?? 0) + (counts?.templates ?? 0);
  const studentContent = counts?.experiences ?? 0;
  const operationsSignal = (counts?.announcements ?? 0) + (counts?.companies ?? 0);
  const reviewQueue = counts?.resourceSubmissionsPending ?? 0;
  const queueStatus =
    reviewQueue === 0
      ? "Clear"
      : reviewQueue <= 3
        ? "Stable"
        : "Attention needed";

  return (
    <section
      className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_12px_40px_rgba(0,77,38,0.06)] sm:p-8"
      aria-labelledby="admin-ai-insights-heading"
    >
      <div className="flex flex-col gap-4 border-b border-slate-200/80 pb-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-green">
            I KNOW
          </p>
          <h2
            id="admin-ai-insights-heading"
            className="mt-1 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl"
          >
            AI Insights
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Management overview generated from live platform records.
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
          <p className="mt-5 text-sm leading-relaxed text-slate-700">
            {summary}
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <article className="rounded-xl border border-slate-200/90 bg-[#f8fafc] px-4 py-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                Knowledge assets
              </p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900">
                {totalKnowledge}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Articles and templates ready for students
              </p>
            </article>

            <article className="rounded-xl border border-slate-200/90 bg-[#f8fafc] px-4 py-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                Student contributions
              </p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900">
                {studentContent}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Published experiences from internship reports
              </p>
            </article>

            <article className="rounded-xl border border-slate-200/90 bg-[#f8fafc] px-4 py-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                Operational signal
              </p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900">
                {operationsSignal}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Combined announcements and company records
              </p>
            </article>

            <article className="rounded-xl border border-slate-200/90 bg-[#f8fafc] px-4 py-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                Review queue
              </p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900">
                {reviewQueue}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Status: {queueStatus}
              </p>
            </article>
          </div>
        </>
      )}
    </section>
  );
}
