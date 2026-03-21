import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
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
    <div className="content-shell">
      <PageHeader
        eyebrow={article.category}
        title={article.title}
        description={article.summary}
      />

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <article className="card-surface border-brand-green/10 p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500">
            <span className="rounded-full bg-brand-mist px-3 py-1 font-semibold uppercase tracking-[0.2em] text-brand-green">
              {article.category}
            </span>
            <span>{article.readTime}</span>
            <span>Updated {article.updatedAt}</span>
          </div>

          <div className="mt-8 space-y-5 text-base leading-8 text-slate-700">
            {article.content.split(". ").map((paragraph, index) => (
              <p key={`${article.id}-${index}`}>
                {paragraph.endsWith(".") ? paragraph : `${paragraph}.`}
              </p>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href="/knowledge-base"
              className="inline-flex rounded-full bg-brand-green px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-greenDeep"
            >
              Back to Knowledge Base
            </Link>
            <Link
              href="/templates"
              className="inline-flex rounded-full border border-brand-green/15 bg-brand-mist px-5 py-3 text-sm font-semibold text-brand-green transition hover:border-brand-gold/40 hover:text-brand-greenDeep"
            >
              Explore Templates
            </Link>
          </div>
        </article>

        <aside className="space-y-5">
          <section className="card-surface border-brand-green/10 p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-brand-gold">
              Topic Context
            </p>
            <h2 className="mt-3 text-2xl font-semibold text-brand-ink">
              {article.category}
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              {categoryDescription}
            </p>
          </section>

          <section className="card-surface border-brand-green/10 p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-brand-gold">
              Related Reading
            </p>
            <div className="mt-4 space-y-4">
              {relatedArticles.map((relatedArticle) => (
                <Link
                  key={relatedArticle.id}
                  href={`/knowledge-base/${relatedArticle.slug}`}
                  className="block rounded-[1.4rem] border border-brand-green/10 bg-brand-surface p-4 transition hover:-translate-y-1 hover:border-brand-gold/40"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
                    {relatedArticle.category}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold text-brand-ink">
                    {relatedArticle.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {relatedArticle.summary}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        </aside>
      </section>
    </div>
  );
}
