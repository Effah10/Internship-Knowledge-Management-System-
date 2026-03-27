import Link from "next/link";
import { InsightsAnalyticsView } from "@/components/admin/insights-analytics-view";
import {
  fetchAdminInsightCounts,
  generateAdminInsightSummary,
} from "@/services/admin-insights.service";

export const dynamic = "force-dynamic";

export default async function AdminInsightsPage() {
  const insights = await fetchAdminInsightCounts();
  const summary =
    insights.data && !insights.error
      ? generateAdminInsightSummary(insights.data)
      : null;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 border-b border-slate-200/80 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-green">
            I-KNOW · Analytics
          </p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            AI analytics
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Visual breakdown of live catalog metrics. Data is refreshed on each visit.
          </p>
        </div>
        <Link
          href="/admin"
          className="inline-flex w-fit items-center justify-center rounded-xl border border-slate-200/90 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-portal-green/30 hover:text-portal-green"
        >
          ← Back to dashboard
        </Link>
      </div>

      {!insights.data || insights.error ? (
        <div className="rounded-2xl border border-amber-200/90 bg-amber-50/80 px-5 py-4 text-sm text-amber-950">
          Unable to generate insights at the moment.
        </div>
      ) : (
        <InsightsAnalyticsView counts={insights.data} summary={summary} />
      )}
    </div>
  );
}
