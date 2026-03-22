import { KnowledgeBaseClientPage } from "@/app/knowledge-base/knowledge-base-client";
import { getAllKnowledgeArticles } from "@/services/knowledge-articles.service";
import { getAllCategories } from "@/services/categories";
import type { Category, KnowledgeArticle } from "@/lib/types/entities";

export default async function KnowledgeBasePage() {
  let articles: KnowledgeArticle[] = [];
  let categories: Category[] = [];

  try {
    [articles, categories] = await Promise.all([
      getAllKnowledgeArticles({ throwOnError: true }),
      getAllCategories(),
    ]);
  } catch (error) {
    console.error("[knowledge-base.page] Failed to load knowledge articles:", error);

    categories = await getAllCategories();
  }

  return <KnowledgeBaseClientPage articles={articles} categories={categories} />;
}
