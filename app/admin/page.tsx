import { AdminPageClient } from "@/app/admin/admin-page-client";
import { requireAdminUser } from "@/lib/auth/guards";
import { getAllAnnouncements } from "@/services/announcements";
import { getAllArticles } from "@/services/articles";
import { getAllCompanies } from "@/services/companies";
import { getAllExperiences } from "@/services/experiences";
import { getAllTemplates } from "@/services/templates";

export default async function AdminPage() {
  await requireAdminUser({ redirectTo: "/login" });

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
