import { getAllAnnouncements } from "@/services/announcements";
import { getAllArticles, getArticleBySlug } from "@/services/articles";
import { getAllCompanies } from "@/services/companies";
import { getAllExperiences } from "@/services/experiences";
import { getAllTemplates } from "@/services/templates";

export async function getKnowledgeArticles() {
  return getAllArticles();
}

export async function getKnowledgeArticleBySlug(slug: string) {
  return getArticleBySlug(slug);
}

export async function getCompanies() {
  return getAllCompanies();
}

export async function getTemplates() {
  return getAllTemplates();
}

export async function getAnnouncements() {
  return getAllAnnouncements({ publishedOnly: true });
}

export async function getExperiences() {
  return getAllExperiences();
}
