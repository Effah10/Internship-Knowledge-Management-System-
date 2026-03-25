import Link from "next/link";
import { notFound } from "next/navigation";
import { KnowledgeHubHero } from "@/components/knowledge/knowledge-hub-hero";
import { getKnowledgeArticleBySlug, getKnowledgeArticles } from "@/lib/services/content";
import { getAllCategories } from "@/services/categories";

type KnowledgeArticleDetailPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export function generateStaticParams() {
  return getKnowledgeArticles().then((knowledgeArticles) =>
    knowledgeArticles.map((article) => ({
      slug: article.slug,
    })),
  );
}

export default async function KnowledgeArticleDetailPage({
  params,
}: KnowledgeArticleDetailPageProps) {
  const { slug } = await params;
  const [article, knowledgeArticles, categories] = await Promise.all([
    getKnowledgeArticleBySlug(slug),
    getKnowledgeArticles(),
    getAllCategories(),
  ]);

  if (!article) {
    notFound();
  }

  const relatedArticles = knowledgeArticles
    .filter(
      (entry) =>
        entry.slug !== article.slug && entry.categoryId === article.categoryId,
    )
    .slice(0, 3);

  const categoryDescription = categories.find(
    (category) => category.id === article.categoryId,
  )?.description;

  return (
    <div className="space-y-0">
      <KnowledgeHubHero
        eyebrow={article.category}
        title={article.title}
        description={article.summary}
      />

      <div className="relative z-10 bg-[#f8fafc] pb-16 pt-8 sm:pb-20">
        <div className="page-shell">
          <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,300px)] xl:gap-10">
            <article className="min-w-0 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_16px_48px_rgba(0,77,38,0.07)] sm:p-9 lg:p-10">
              <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500">
                <span className="rounded-full bg-[#e8e8ea] px-3 py-1 text-xs font-bold uppercase tracking-wide text-slate-800">
                  {article.category}
                </span>
                <span>{article.readTime}</span>
                <span className="hidden h-1 w-1 rounded-full bg-slate-300 sm:inline" aria-hidden />
                <span>Updated {article.updatedAt}</span>
              </div>

              <div className="mt-8 space-y-5 text-base leading-[1.75] text-slate-700">
                {article.content.split(". ").map((paragraph, index) => (
                  <p key={`${article.id}-${index}`}>
                    {paragraph.endsWith(".") ? paragraph : `${paragraph}.`}
                  </p>
                ))}
              </div>

              <div className="mt-10 flex flex-wrap gap-3 border-t border-slate-200/90 pt-8">
                <Link
                  href="/knowledge-base"
                  className="inline-flex rounded-full bg-portal-green px-6 py-3 text-sm font-bold uppercase tracking-wide text-white shadow-md transition hover:bg-portal-green-dark"
                >
                  ← Knowledge Hub
                </Link>
                <Link
                  href="/templates"
                  className="inline-flex rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-800 transition hover:border-portal-green/35 hover:text-portal-green"
                >
                  Templates
                </Link>
              </div>
            </article>

            <aside className="space-y-6">
              <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-7">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-green">
                  About this topic
                </p>
                <h2 className="mt-3 text-xl font-extrabold text-slate-900">
                  {article.category}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {categoryDescription ?? "Official Training Unit guidance for this area of the internship journey."}
                </p>
              </section>

              <section className="rounded-2xl border border-slate-200/90 bg-gradient-to-br from-white to-slate-50 p-6 shadow-sm sm:p-7">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-green">
                  Related reading
                </p>
                <div className="mt-5 space-y-3">
                  {relatedArticles.length === 0 ? (
                    <p className="text-sm text-slate-600">
                      No other articles in this topic yet.
                    </p>
                  ) : (
                    relatedArticles.map((relatedArticle) => (
                      <Link
                        key={relatedArticle.id}
                        href={`/knowledge-base/${relatedArticle.slug}`}
                        className="block rounded-xl border border-slate-200/80 bg-white p-4 transition hover:border-portal-green/30 hover:shadow-md"
                      >
                        <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                          {relatedArticle.category}
                        </p>
                        <h3 className="mt-2 text-base font-extrabold leading-snug text-slate-900">
                          {relatedArticle.title}
                        </h3>
                        <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                          {relatedArticle.summary}
                        </p>
                      </Link>
                    ))
                  )}
                </div>
              </section>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
