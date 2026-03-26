"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { KnowledgeHubHero } from "@/components/knowledge/knowledge-hub-hero";
import type { Category, KnowledgeArticle } from "@/lib/types/entities";

const allCategories = { id: "all", name: "All Articles", description: "" };

type KnowledgeBaseClientPageProps = {
  articles: KnowledgeArticle[];
  categories: Category[];
  /** Set when the server could not load articles from Supabase. */
  loadError?: string | null;
};

export function KnowledgeBaseClientPage({
  articles,
  categories,
  loadError,
}: KnowledgeBaseClientPageProps) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");

  const applySearch = () => {
    setQuery((current) => current.trimStart());
  };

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
    <div className="space-y-0">
      <KnowledgeHubHero
        eyebrow="UMaT-Hub"
        title="Knowledge Hub"
        description="Explore official internship guidance, policies, and practical resources in one place. Search by keyword, browse by topic, and open step-by-step articles designed to support you throughout your internship journey."
      />

      <div className="relative z-10 bg-[#f8fafc] pb-16 pt-8 sm:pb-20">
        <div className="page-shell">
          {loadError ? (
            <div
              role="alert"
              className="mb-8 rounded-2xl border border-red-200/90 bg-red-50 px-4 py-3 text-sm text-red-900"
            >
              {loadError}
            </div>
          ) : null}

          <div className="grid gap-8 xl:grid-cols-[minmax(0,300px)_minmax(0,1fr)] xl:gap-10">
            {/* Sidebar — control panel */}
            <aside className="h-fit space-y-6 xl:sticky xl:top-24">
              <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_12px_40px_rgba(0,77,38,0.06)] sm:p-7">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-green">
                  Search
                </p>
                <h2 className="mt-3 text-lg font-extrabold text-slate-900">
                  Find an article
                </h2>
                <label className="mt-5 block">
                  <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Keywords
                  </span>
                  <div className="relative">
                    <svg
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden
                    >
                      <path
                        d="m21 21-4.35-4.35m1.85-5.15a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <input
                      type="search"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Escape") {
                          setQuery("");
                        }
                        if (event.key === "Enter") {
                          applySearch();
                        }
                      }}
                      placeholder="Search title, summary, content, category..."
                      className="w-full rounded-xl border border-slate-200 bg-[#f8fafc] py-3 pl-10 pr-24 text-sm text-slate-900 outline-none ring-0 transition placeholder:text-slate-400 focus:border-portal-green/40 focus:bg-white focus:ring-2 focus:ring-portal-green/15"
                    />
                    <button
                      type="button"
                      onClick={applySearch}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg bg-portal-green px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white transition hover:bg-[#003d22]"
                    >
                      Search
                    </button>
                    {query ? (
                      <button
                        type="button"
                        onClick={() => setQuery("")}
                        className="absolute right-16 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-800"
                      >
                        Clear
                      </button>
                    ) : null}
                  </div>
                </label>

                <div className="mt-6">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Topic
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {[allCategories, ...categories].map((category) => {
                      const isActive = activeCategory === category.id;

                      return (
                        <button
                          key={category.id}
                          type="button"
                          onClick={() => setActiveCategory(category.id)}
                          className={`rounded-full px-3.5 py-2 text-xs font-bold uppercase tracking-wide transition ${
                            isActive
                              ? "bg-portal-green text-white shadow-md shadow-portal-green/25"
                              : "border border-slate-200 bg-white text-slate-700 hover:border-portal-green/30 hover:text-portal-green"
                          }`}
                        >
                          {category.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-gradient-to-br from-white to-slate-50 p-6 shadow-sm sm:p-7">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-green">
                  Library snapshot
                </p>
                <p className="mt-4 text-4xl font-extrabold tabular-nums text-slate-900">
                  {filteredArticles.length}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Articles match your filters. Clear search or pick “All Articles”
                  to see everything.
                </p>
              </div>
            </aside>

            {/* Article index */}
            <section className="min-w-0">
              <div className="flex flex-col gap-2 border-b border-slate-200/90 pb-6 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-green">
                    Articles
                  </p>
                </div>
                <div className="text-sm text-slate-500">
                  <p>
                    {activeCategory === "all"
                      ? "All categories"
                      : `Topic: ${
                          categories.find((c) => c.id === activeCategory)?.name ??
                          ""
                        }`}
                  </p>
                  <p className="mt-1 font-medium text-slate-600">
                    Showing {filteredArticles.length} of {articles.length} results
                  </p>
                </div>
              </div>

              {filteredArticles.length === 0 ? (
                <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-8 py-14 text-center">
                  <p className="text-lg font-extrabold text-slate-900">
                    {loadError ?
                      "Articles unavailable"
                    : articles.length === 0 ?
                      "No published articles yet"
                    : "No matching results found"}
                  </p>
                  <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-600">
                    {loadError ?
                      "Check your connection or try again later."
                    : articles.length === 0 ?
                      "When the Training Unit publishes guidance, it will appear here."
                    : "Try different keywords or switch to another topic filter."}
                  </p>
                </div>
              ) : (
                <ul className="mt-8 space-y-4">
                  {filteredArticles.map((article) => (
                    <li key={article.id}>
                      <Link
                        href={`/knowledge-base/${article.slug}`}
                        className="group flex gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition hover:border-portal-green/25 hover:shadow-[0_16px_40px_rgba(0,77,38,0.08)] sm:gap-6 sm:p-6"
                      >
                        <span
                          className="mt-1 hidden h-14 w-1.5 shrink-0 rounded-full bg-portal-green/25 transition group-hover:bg-portal-green sm:block"
                          aria-hidden
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 gap-y-1">
                            <span className="rounded-full bg-[#e8e8ea] px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-slate-800">
                              {article.category}
                            </span>
                            <span className="text-xs text-slate-500">
                              {article.readTime}
                            </span>
                          </div>
                          <h3 className="mt-3 text-lg font-extrabold leading-snug text-slate-900 transition group-hover:text-portal-green sm:text-xl">
                            {article.title}
                          </h3>
                          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600 sm:line-clamp-3">
                            {article.summary}
                          </p>
                          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                            <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                              Updated {article.updatedAt}
                            </span>
                            <span className="text-sm font-bold text-portal-green">
                              Read article →
                            </span>
                          </div>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
