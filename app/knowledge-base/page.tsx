import { KnowledgeBaseClientPage } from "@/app/knowledge-base/knowledge-base-client";
import { getKnowledgeArticles } from "@/lib/services/content";
import { getAllCategories } from "@/services/categories";

export default async function KnowledgeBasePage() {
  const [articles, categories] = await Promise.all([
    getKnowledgeArticles(),
    getAllCategories(),
  ]);

  return <KnowledgeBaseClientPage articles={articles} categories={categories} />;
}
