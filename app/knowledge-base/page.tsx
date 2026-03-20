import { KnowledgeBaseClientPage } from "@/app/knowledge-base/knowledge-base-client";
import { getKnowledgeArticles } from "@/lib/services/content";

export default async function KnowledgeBasePage() {
  const articles = await getKnowledgeArticles();
  return <KnowledgeBaseClientPage articles={articles} />;
}
