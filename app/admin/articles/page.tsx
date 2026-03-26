import { listKnowledgeArticlesForAdmin } from "@/services/articles";
import { getAllCategories } from "@/services/categories";
import { AdminArticlesClient } from "./admin-articles-client";

export const dynamic = "force-dynamic";

export default async function AdminArticlesPage() {
  const [{ articles, error: fetchError }, categories] = await Promise.all([
    listKnowledgeArticlesForAdmin(),
    getAllCategories(),
  ]);

  return (
    <AdminArticlesClient
      initialArticles={articles}
      categories={categories}
      fetchError={fetchError}
    />
  );
}
