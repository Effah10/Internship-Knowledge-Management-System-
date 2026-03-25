"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PortalPageHero } from "@/components/layout/portal-page-hero";
import type { ResourceTemplate } from "@/lib/types/entities";

const allLabel = "All resources";

type TemplatesClientPageProps = {
  templates: ResourceTemplate[];
};

function ResourceIcon({ actionLabel }: { actionLabel: string }) {
  const isDownload = actionLabel.toLowerCase().includes("download");
  return (
    <div
      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${
        isDownload
          ? "border-portal-green/25 bg-portal-green/10 text-portal-green"
          : "border-slate-200 bg-slate-50 text-slate-600"
      }`}
      aria-hidden
    >
      {isDownload ? (
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
          />
        </svg>
      ) : (
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
          />
        </svg>
      )}
    </div>
  );
}

export function TemplatesClientPage({ templates }: TemplatesClientPageProps) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState(allLabel);

  const categories = useMemo(() => {
    const unique = [...new Set(templates.map((t) => t.category))].sort();
    return [allLabel, ...unique];
  }, [templates]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return templates.filter((t) => {
      const catOk = activeCategory === allLabel || t.category === activeCategory;
      const qOk =
        q.length === 0 ||
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.type.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [templates, query, activeCategory]);

  return (
    <div className="space-y-0">
      <PortalPageHero
        eyebrow="Templates & resources"
        title="Documents and guides for every internship stage"
        description="Filter by topic, search by keyword, then open or download official-style letters, reports, and checklists—aligned with the portal look used across the site."
        watermark="TM"
      />

      <div className="relative z-10 bg-[#f8fafc] pb-16 pt-8 sm:pb-20">
        <div className="page-shell">
          <div className="grid gap-8 xl:grid-cols-[minmax(0,300px)_minmax(0,1fr)] xl:gap-10">
            <aside className="h-fit space-y-6 xl:sticky xl:top-24">
              <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_12px_40px_rgba(0,77,38,0.06)] sm:p-7">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-green">
                  Find resources
                </p>
                <h2 className="mt-3 text-lg font-extrabold text-slate-900">
                  Search & topics
                </h2>

                <label className="mt-5 block">
                  <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Search
                  </span>
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Title, topic, or format…"
                    className="w-full rounded-xl border border-slate-200 bg-[#f8fafc] px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-portal-green/40 focus:bg-white focus:ring-2 focus:ring-portal-green/15"
                  />
                </label>

                <div className="mt-6">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Category
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {categories.map((cat) => {
                      const isActive = activeCategory === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setActiveCategory(cat)}
                          className={`rounded-full px-3.5 py-2 text-left text-xs font-bold uppercase tracking-wide transition ${
                            isActive
                              ? "bg-portal-green text-white shadow-md shadow-portal-green/25"
                              : "border border-slate-200 bg-white text-slate-700 hover:border-portal-green/30 hover:text-portal-green"
                          }`}
                        >
                          {cat === allLabel ? "All" : cat}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-gradient-to-br from-white to-slate-50 p-6 shadow-sm sm:p-7">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-green">
                  Library
                </p>
                <p className="mt-4 text-4xl font-extrabold tabular-nums text-slate-900">
                  {filtered.length}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {filtered.length === templates.length
                    ? "Resources match your filters."
                    : "Resources shown after search and category filters."}
                </p>
              </div>
            </aside>

            <section className="min-w-0">
              <div className="border-b border-slate-200/90 pb-6">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-green">
                  Catalogue
                </p>
                <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                  Pick a template
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">
                  Each card shows the resource type—download files or open
                  view-only guides. Links use the same actions as before.
                </p>
              </div>

              {filtered.length === 0 ? (
                <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-8 py-14 text-center">
                  <p className="text-lg font-extrabold text-slate-900">
                    Nothing matches
                  </p>
                  <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-600">
                    Clear the search or choose “All” to see every resource.
                  </p>
                </div>
              ) : (
                <ul className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {filtered.map((template) => (
                    <li key={template.id}>
                      <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition hover:border-portal-green/30 hover:shadow-[0_20px_48px_rgba(0,77,38,0.1)]">
                        <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gradient-to-br from-portal-green/[0.07] to-transparent" />
                        <div className="relative flex flex-1 flex-col p-6 sm:p-7">
                          <div className="flex items-start justify-between gap-4">
                            <ResourceIcon actionLabel={template.actionLabel} />
                            <span className="rounded-full bg-[#e8e8ea] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-700">
                              {template.type}
                            </span>
                          </div>

                          <p className="mt-5 text-[11px] font-bold uppercase tracking-wide text-portal-green">
                            {template.category}
                          </p>
                          <h3 className="mt-2 text-lg font-extrabold leading-snug text-slate-900 transition group-hover:text-portal-green sm:text-xl">
                            {template.title}
                          </h3>
                          <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">
                            {template.description}
                          </p>

                          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                              Training Unit resource
                            </span>
                            <Link
                              href={template.href}
                              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition ${
                                template.actionLabel === "Download"
                                  ? "bg-portal-green text-white shadow-md hover:bg-portal-green-dark"
                                  : "border border-slate-200 bg-white text-slate-800 hover:border-portal-green/35 hover:text-portal-green"
                              }`}
                            >
                              {template.actionLabel}
                              <span className="transition group-hover:translate-x-0.5">→</span>
                            </Link>
                          </div>
                        </div>
                      </article>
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
