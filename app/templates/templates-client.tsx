"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { PortalPageHero } from "@/components/layout/portal-page-hero";
import { useAuthSession } from "@/lib/hooks/use-auth-session";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type { ResourceTemplate } from "@/lib/types/entities";

const allLabel = "All resources";

type TemplatesClientPageProps = {
  templates: ResourceTemplate[];
  loadError?: boolean;
};

function ResourceIcon({ actionLabel }: { actionLabel: string }) {
  const isDownload = actionLabel.toLowerCase().includes("download");
  return (
    <div
      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border shadow-sm ${
        isDownload
          ? "border-portal-green/25 bg-gradient-to-br from-[#f0faf5] via-white to-[#e4f3ea] text-portal-green"
          : "border-portal-green/15 bg-gradient-to-br from-white via-[#f7fbf8] to-[#edf7f1] text-portal-green"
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

export function TemplatesClientPage({
  templates,
  loadError = false,
}: TemplatesClientPageProps) {
  const router = useRouter();
  const { loading: sessionLoading, role: sessionRole } = useAuthSession();
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState(allLabel);
  const [previewTemplate, setPreviewTemplate] = useState<ResourceTemplate | null>(null);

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

  const handleDownload = async (template: ResourceTemplate) => {
    const href = template.href;
    if (!href || href === "#") return;

    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      router.push("/login");
      return;
    }

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.user) {
      router.push("/login");
      return;
    }

    window.open(href, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="space-y-0">
      <PortalPageHero
        eyebrow="Resource Library"
        title="Templates & Resources"
        description="Access ready-to-use documents, guides, and tools for every stage of your internship. Search, preview, and download professionally structured resources to support your applications and reporting."
        watermark="TM"
      />

      <div className="relative z-10 bg-[#f8fafc] pb-16 pt-8 sm:pb-20">
        <div className="page-shell">
          {loadError ? (
            <div
              role="alert"
              className="mb-8 rounded-2xl border border-red-200/90 bg-red-50 px-4 py-3 text-sm text-red-900"
            >
              Resources are unavailable right now. Please try again later.
            </div>
          ) : null}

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
                      onChange={(e) => setQuery(e.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Escape") {
                          setQuery("");
                        }
                      }}
                      placeholder="Search title, description, or file type..."
                      className="w-full rounded-xl border border-slate-200 bg-[#f8fafc] py-3 pl-10 pr-16 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-portal-green/40 focus:bg-white focus:ring-2 focus:ring-portal-green/15"
                    />
                    {query ? (
                      <button
                        type="button"
                        onClick={() => setQuery("")}
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-800"
                      >
                        Clear
                      </button>
                    ) : null}
                  </div>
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
              <div className="flex flex-col gap-3 border-b border-slate-200/90 pb-6 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-green">
                    Catalogue
                  </p>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">
                    Browse professional internship resources and open each file in
                    an in page preview before downloading.
                  </p>
                  <p className="mt-2 text-sm font-medium text-slate-500">
                    Showing {filtered.length} of {templates.length} results
                  </p>
                </div>
                {!sessionLoading && sessionRole === "student" ? (
                  <div className="flex max-w-sm flex-col items-stretch gap-2 sm:items-end">
                    <Link
                      href="/student/upload-resource"
                      className="inline-flex shrink-0 items-center justify-center rounded-full border border-portal-green/25 bg-white px-4 py-2 text-sm font-semibold text-portal-green shadow-sm transition hover:border-portal-green/40 hover:bg-[#f0faf5]"
                    >
                      Suggest resource
                    </Link>
                    <p className="text-right text-[11px] leading-snug text-slate-500">
                      Suggestions are reviewed first; they appear as catalogue cards only
                      after approval.
                    </p>
                  </div>
                ) : null}
              </div>

              {filtered.length === 0 ? (
                <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-8 py-14 text-center">
                  <p className="text-lg font-extrabold text-slate-900">
                    No matching results found
                  </p>
                  <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-600">
                    Clear the search or choose “All” to see every resource.
                  </p>
                </div>
              ) : (
                <ul className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {filtered.map((template) => (
                    <li key={template.id}>
                      <article className="group relative flex h-full flex-col overflow-hidden rounded-[28px] border border-portal-green/10 bg-white shadow-[0_14px_34px_rgba(15,23,42,0.06)] ring-1 ring-portal-green/5 transition duration-300 hover:-translate-y-1 hover:border-portal-green/25 hover:shadow-[0_24px_55px_rgba(0,77,38,0.14)]">
                        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-portal-green via-portal-green-light to-portal-green" />
                        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#f0faf5] via-[#f8fcfa] to-transparent" />
                        <div className="pointer-events-none absolute right-0 top-0 h-32 w-32 rounded-full bg-portal-green-light/15 blur-3xl transition duration-300 group-hover:scale-110 group-hover:bg-portal-green-light/20" />
                        <div className="pointer-events-none absolute -left-10 bottom-0 h-24 w-24 rounded-full bg-portal-green/8 blur-3xl" />
                        <div className="pointer-events-none absolute inset-x-6 top-[84px] h-px bg-gradient-to-r from-transparent via-portal-green/10 to-transparent" />
                        <div className="relative flex flex-1 flex-col p-6 sm:p-7">
                          <div className="flex items-start justify-between gap-4">
                            <ResourceIcon actionLabel={template.actionLabel} />
                            <span className="rounded-full border border-portal-green/10 bg-white/95 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-portal-green shadow-sm">
                              {template.type}
                            </span>
                          </div>

                          <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.2em] text-portal-green">
                            {template.category}
                          </p>
                          <h3 className="mt-2 text-lg font-extrabold leading-snug text-slate-900 transition group-hover:text-portal-green sm:text-xl">
                            {template.title}
                          </h3>
                          <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">
                            {template.description}
                          </p>

                          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-portal-green/10 pt-5">
                            <span className="rounded-full bg-[#f0faf5] px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-portal-green/80">
                              Training Unit resource
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={!template.href || template.href === "#"}
                                onClick={() => setPreviewTemplate(template)}
                                className="inline-flex items-center gap-2 rounded-full border border-portal-green/12 bg-white px-4 py-2 text-sm font-bold text-slate-800 shadow-sm transition hover:border-portal-green/30 hover:bg-[#f0faf5] hover:text-portal-green disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                Preview
                              </button>
                              <button
                                type="button"
                                disabled={!template.href || template.href === "#"}
                                onClick={() => void handleDownload(template)}
                                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-portal-green via-[#005b2d] to-portal-green-dark px-4 py-2 text-sm font-bold text-white shadow-lg shadow-portal-green/25 transition hover:from-portal-green-dark hover:via-portal-green hover:to-[#002f19] disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                Download
                              </button>
                            </div>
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

      {previewTemplate ? (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/55 p-4">
          <div className="w-full max-w-5xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_60px_rgba(0,0,0,0.35)]">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 sm:px-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-portal-green">
                  Resource Preview
                </p>
                <h3 className="mt-1 text-lg font-extrabold text-slate-900">
                  {previewTemplate.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewTemplate(null)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Close
              </button>
            </div>
            <div className="h-[70vh] bg-slate-50">
              {previewTemplate.href && previewTemplate.href !== "#" ? (
                <iframe
                  src={previewTemplate.href}
                  title={`Preview ${previewTemplate.title}`}
                  className="h-full w-full"
                />
              ) : (
                <div className="flex h-full items-center justify-center px-6 text-center text-sm text-slate-600">
                  Preview is unavailable for this resource.
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
