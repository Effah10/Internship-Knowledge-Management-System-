import { getAllAnnouncements } from "@/services/announcements";
import { getAllArticles } from "@/services/articles";
import { getAllCompanies } from "@/services/companies";
import { getAllExperiences } from "@/services/experiences";
import { getAllTemplates } from "@/services/templates";

export async function loadAdminWorkspaceData() {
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

  return {
    initialArticles,
    initialCompanies,
    initialTemplates,
    initialAnnouncements,
    initialExperiences,
  };
}
