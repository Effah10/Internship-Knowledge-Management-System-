import { AdminPageClient } from "@/app/admin/admin-page-client";
import { AdminAIInsightsCard } from "@/components/admin/admin-ai-insights";
import { loadAdminWorkspaceData } from "@/lib/admin/load-workspace-data";
import {
  fetchAdminInsightCounts,
  generateAdminInsightSummary,
} from "@/services/admin-insights.service";
import { getAllCategories } from "@/services/categories";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const {
    initialArticles,
    initialCompanies,
    initialTemplates,
    initialAnnouncements,
    initialExperiences,
  } = await loadAdminWorkspaceData();
  const articleCategories = await getAllCategories();

  const insights = await fetchAdminInsightCounts();
  const summary =
    insights.data && !insights.error
      ? generateAdminInsightSummary(insights.data)
      : null;

  return (
    <div className="space-y-10">
      <AdminAIInsightsCard
        counts={insights.data}
        summary={summary}
        failed={Boolean(insights.error) || !insights.data}
      />
      <AdminPageClient
        initialArticles={initialArticles}
        initialCompanies={initialCompanies}
        initialTemplates={initialTemplates}
        initialAnnouncements={initialAnnouncements}
        initialExperiences={initialExperiences}
        articleCategories={articleCategories}
      />
    </div>
  );
}
