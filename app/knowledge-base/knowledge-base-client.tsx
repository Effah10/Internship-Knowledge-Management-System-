"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import type { Category, KnowledgeArticle } from "@/lib/types/entities";

const allCategories = { id: "all", name: "All Articles", description: "" };

type KnowledgeBaseClientPageProps = {
  articles: KnowledgeArticle[];
  categories: Category[];
};

export function KnowledgeBaseClientPage({
  articles,
  categories,
}: KnowledgeBaseClientPageProps) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");

  const filteredArticles = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return articles.filter((article) => {
      const matchesCategory =
        activeCategory === "all" || article.categoryId === activeCategory;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        article.title.toLowerCase().includes(normalizedQuery) ||
        article.summary.toLowerCase().includes(normalizedQuery) ||
        article.category.toLowerCase().includes(normalizedQuery) ||
        article.content.toLowerCase().includes(normalizedQuery);

      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, articles, query]);

  return (
    <div className="content-shell">
      <PageHeader
        eyebrow="Knowledge Base"
        title="The core library for internship guidance, templates, rules, and support."
        description="Search official training unit knowledge, filter by topic, and open detailed article pages for reusable guidance across the internship journey."
      />

      <section className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="card-surface border-brand-green/10 p-6 sm:p-7">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-brand-gold">
              Search
            </p>
            <h2 className="mt-3 text-2xl font-semibold text-brand-ink">
              Find what you need quickly
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Search titles, summaries, and article content, then narrow the
              results by category.
            </p>
          </div>

          <label className="mt-6 block">
            <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
              Search articles
            </span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search procedures, CVs, reports, FAQs..."
              className="w-full rounded-2xl border border-brand-green/15 bg-brand-mist px-4 py-3 text-sm text-brand-ink outline-none transition placeholder:text-slate-400 focus:border-brand-gold/60 focus:bg-white"
            />
          </label>

          <div className="mt-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
              Categories
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {[allCategories, ...categories].map((category) => {
                const isActive = activeCategory === category.id;

                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => setActiveCategory(category.id)}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                      isActive
                        ? "bg-brand-green text-white shadow-[0_12px_24px_rgba(22,92,54,0.18)]"
                        : "border border-brand-green/10 bg-white text-brand-green hover:border-brand-gold/40 hover:text-brand-greenDeep"
                    }`}
                  >
                    {category.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 rounded-[1.5rem] border border-brand-green/10 bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-gold">
              Results
            </p>
            <p className="mt-3 text-3xl font-semibold text-brand-green">
              {filteredArticles.length}
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Knowledge articles currently visible in the library.
            </p>
          </div>
        </aside>

        <section className="space-y-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-brand-gold">
                Knowledge Articles
              </p>
              <h2 className="mt-2 text-3xl font-semibold text-brand-ink">
                Reusable internship guidance
              </h2>
            </div>
            <p className="text-sm text-slate-500">
              {activeCategory === "all"
                ? "Showing all categories"
                : `Filtered by ${
                    categories.find((category) => category.id === activeCategory)
                      ?.name
                  }`}
            </p>
          </div>

          {filteredArticles.length === 0 ? (
            <div className="card-surface border-brand-green/10 p-8 text-center">
              <h3 className="text-2xl font-semibold text-brand-ink">
                No articles match that search
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                Try a broader keyword or switch to another category filter.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {filteredArticles.map((article) => (
                <article
                  key={article.id}
                  className="group rounded-[1.85rem] border border-brand-green/10 bg-white p-6 shadow-card transition hover:-translate-y-1 hover:border-brand-gold/40 hover:shadow-[0_22px_40px_rgba(16,69,40,0.10)]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className="rounded-full bg-brand-mist px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-brand-green">
                      {article.category}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      {article.readTime}
                    </span>
                  </div>

                  <h3 className="mt-5 text-2xl font-semibold text-brand-ink transition group-hover:text-brand-green">
                    {article.title}
                  </h3>
                  <p className="mt-4 text-sm leading-7 text-slate-600">
                    {article.summary}
                  </p>

                  <div className="mt-6 flex items-center justify-between gap-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                      Updated {article.updatedAt}
                    </p>
                    <Link
                      href={`/knowledge-base/${article.slug}`}
                      className="text-sm font-semibold text-brand-green transition hover:text-brand-gold"
                    >
                      Read more
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>
    </div>
  );
}
