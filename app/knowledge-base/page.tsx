import { KnowledgeBaseClientPage } from "@/app/knowledge-base/knowledge-base-client";
import { getAllKnowledgeArticles } from "@/services/knowledge-articles.service";
import { getAllCategories } from "@/services/categories";
import type { Category, KnowledgeArticle } from "@/lib/types/entities";

/** Always render from Supabase on each request (no static snapshot of articles). */
export const dynamic = "force-dynamic";

export default async function KnowledgeBasePage() {
  let articles: KnowledgeArticle[] = [];
  let categories: Category[] = [];
  let loadError: string | null = null;

  try {
    [articles, categories] = await Promise.all([
      getAllKnowledgeArticles({
        throwOnError: true,
      }),
      getAllCategories(),
    ]);
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.warn(
        "[knowledge-base.page] Failed to load knowledge articles (handled):",
        error,
      );
    }
    loadError =
      error instanceof Error ?
        error.message
      : "Could not load articles. Please try again later.";
    try {
      categories = await getAllCategories();
    } catch {
      categories = [];
    }
  }

  return (
    <KnowledgeBaseClientPage
      articles={articles}
      categories={categories}
      loadError={loadError}
    />
  );
}
