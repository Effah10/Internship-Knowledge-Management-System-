import { AdminPageClient } from "@/app/admin/admin-page-client";
import { getAllAnnouncements } from "@/services/announcements";
import { getAllArticles } from "@/services/articles";
import { getAllCompanies } from "@/services/companies";
import { getAllExperiences } from "@/services/experiences";
import { getAllTemplates } from "@/services/templates";

export default async function AdminPage() {
  // TODO: Enable `requireAdminUser()` here once real role-gated admin access is
  // turned on for deployed environments. The helper is available in
  // `lib/auth/guards.ts`, but the current UI preview stays open during the
  // progressive Supabase migration.
  const [
    initialArticles,
    initialCompanies,
    initialTemplates,
    initialAnnouncements,
    initialExperiences,
  ] = await Promise.all([
    getAllArticles(),
    getAllCompanies(),
    getAllTemplates(),
    getAllAnnouncements(),
    getAllExperiences(),
  ]);

  return (
    <AdminPageClient
      initialArticles={initialArticles}
      initialCompanies={initialCompanies}
      initialTemplates={initialTemplates}
      initialAnnouncements={initialAnnouncements}
      initialExperiences={initialExperiences}
    />
  );
}
