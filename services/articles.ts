import { knowledgeArticles as mockKnowledgeArticles } from "@/data/mock-data";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types";
import type { KnowledgeArticle } from "@/lib/types/entities";

type ArticleRow = Database["public"]["Tables"]["knowledge_articles"]["Row"];
type ArticleInsert = Database["public"]["Tables"]["knowledge_articles"]["Insert"];
type ArticleUpdate = Database["public"]["Tables"]["knowledge_articles"]["Update"];

function mapArticle(row: ArticleRow): KnowledgeArticle {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    categoryId: row.category_id,
    category: row.category_name,
    summary: row.summary,
    content: row.content,
    updatedAt: row.updated_at,
    readTime: row.read_time,
  };
}

function sortArticles(items: KnowledgeArticle[]) {
  return [...items].sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
}

export async function getAllArticles() {
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    return sortArticles(mockKnowledgeArticles);
  }

  const { data, error } = await supabase
    .from("knowledge_articles")
    .select("*")
    .eq("published", true)
    .order("updated_at", { ascending: false });

  if (error || !data) {
    return sortArticles(mockKnowledgeArticles);
  }

  return data.map(mapArticle);
}

export async function getArticleById(id: string) {
  const articles = await getAllArticles();
  return articles.find((article) => article.id === id) ?? null;
}

export async function getArticleBySlug(slug: string) {
  const articles = await getAllArticles();
  return articles.find((article) => article.slug === slug) ?? null;
}

export async function createArticle(payload: ArticleInsert) {
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    return {
      data: null,
      error: new Error("Supabase is not configured. Article creation is unavailable."),
    };
  }

  const table = supabase.from("knowledge_articles") as any;
  const { data, error } = await table.insert(payload).select().single();

  return {
    data: data ? mapArticle(data) : null,
    error: error ?? null,
  };
}

export async function updateArticle(id: string, payload: ArticleUpdate) {
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    return {
      data: null,
      error: new Error("Supabase is not configured. Article updates are unavailable."),
    };
  }

  const table = supabase.from("knowledge_articles") as any;
  const { data, error } = await table.update(payload).eq("id", id).select().single();

  return {
    data: data ? mapArticle(data) : null,
    error: error ?? null,
  };
}

export async function deleteArticle(id: string) {
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    return {
      success: false,
      error: new Error("Supabase is not configured. Article deletion is unavailable."),
    };
  }

  const table = supabase.from("knowledge_articles") as any;
  const { error } = await table.delete().eq("id", id);
  return { success: !error, error: error ?? null };
}
