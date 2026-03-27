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
  try {
    return await getAllCompanies();
  } catch (error) {
    console.error("[content] getCompanies:", error);
    return [];
  }
}

export async function getTemplates() {
  try {
    return await getAllTemplates();
  } catch (error) {
    console.error("[content] getTemplates:", error);
    return [];
  }
}

export async function getAnnouncements() {
  try {
    return await getAllAnnouncements();
  } catch (error) {
    console.error("[content] getAnnouncements:", error);
    return [];
  }
}

export async function getExperiences() {
  try {
    return await getAllExperiences();
  } catch (error) {
    console.error("[content] getExperiences:", error);
    return [];
  }
}
