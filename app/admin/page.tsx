import { AdminPageClient } from "@/app/admin/admin-page-client";
import { loadAdminWorkspaceData } from "@/lib/admin/load-workspace-data";
import { getAllCategories } from "@/services/categories";

export default async function AdminPage() {
  const {
    initialArticles,
    initialCompanies,
    initialTemplates,
    initialAnnouncements,
    initialExperiences,
  } = await loadAdminWorkspaceData();
  const articleCategories = await getAllCategories();

  return (
    <AdminPageClient
      initialArticles={initialArticles}
      initialCompanies={initialCompanies}
      initialTemplates={initialTemplates}
      initialAnnouncements={initialAnnouncements}
      initialExperiences={initialExperiences}
      articleCategories={articleCategories}
    />
  );
}
