import type { KnowledgeArticle } from "@/lib/types/entities";
import { getAllAnnouncements } from "@/services/announcements";
import { getAllArticles, getArticleBySlug } from "@/services/articles";
import { getAllCompanies } from "@/services/companies";
import { getAllExperiences } from "@/services/experiences";
import { getAllTemplates } from "@/services/templates";

/**
 * Student / public pages: published articles only; never throw (home / hub stay up
 * if Supabase or RLS fails).
 */
const STUDENT_ARTICLE_OPTIONS = {
  throwOnError: false,
} as const;

export async function getKnowledgeArticles(): Promise<KnowledgeArticle[]> {
  try {
    return await getAllArticles(STUDENT_ARTICLE_OPTIONS);
  } catch (error) {
    console.error("[content] getKnowledgeArticles:", error);
    return [];
  }
}

export async function getKnowledgeArticleBySlug(slug: string) {
  try {
    return await getArticleBySlug(slug, STUDENT_ARTICLE_OPTIONS);
  } catch (error) {
    console.error("[content] getKnowledgeArticleBySlug:", slug, error);
    return null;
  }
}

export async function getCompanies() {
  return getAllCompanies();
}

export async function getTemplates() {
  return getAllTemplates();
}

export async function getAnnouncements() {
  return getAllAnnouncements();
}

export async function getExperiences() {
  return getAllExperiences();
}
