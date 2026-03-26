"use client";

import { useMemo, useState } from "react";
import { PortalPageHero } from "@/components/layout/portal-page-hero";
import type { Announcement } from "@/lib/types/entities";

type FilterMode = "all" | "pinned" | "important";

type AnnouncementsClientPageProps = {
  announcements: Announcement[];
  loadError: boolean;
};

export function AnnouncementsClientPage({
  announcements,
  loadError,
}: AnnouncementsClientPageProps) {
  const [query, setQuery] = useState("");
  const [filterMode, setFilterMode] = useState<FilterMode>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return announcements.filter((a) => {
      const textOk =
        q.length === 0 ||
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q);
      const pinOk =
        filterMode !== "pinned" || a.pinned === true;
      const impOk =
        filterMode !== "important" || a.important === true;
      return textOk && pinOk && impOk;
    });
  }, [announcements, query, filterMode]);

  const pinnedCount = announcements.filter((a) => a.pinned).length;
  const importantCount = announcements.filter((a) => a.important).length;

  return (
    <div className="space-y-0">
      <PortalPageHero
        eyebrow="Training Unit"
        title="Announcements"
        description="Stay up to date with official Training Unit updates, deadlines, and important notices. Check regularly to ensure you don’t miss key internship requirements or opportunities."
        watermark="AN"
      />

      <div className="relative z-10 bg-[#f8fafc] pb-16 pt-8 sm:pb-20">
        <div className="page-shell">
          <div className="grid gap-8 xl:grid-cols-[minmax(0,300px)_minmax(0,1fr)] xl:gap-10">
            <aside className="h-fit space-y-6 xl:sticky xl:top-24">
              <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_12px_40px_rgba(0,77,38,0.06)] sm:p-7">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-green">
                  Notice board
                </p>
                <h2 className="mt-3 text-lg font-extrabold text-slate-900">
                  Find a notice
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
                      placeholder="Search title or content..."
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
                    Show
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {(
                      [
                        { id: "all" as const, label: "All" },
                        { id: "pinned" as const, label: "Pinned" },
                        { id: "important" as const, label: "Important" },
                      ] as const
                    ).map((item) => {
                      const isActive = filterMode === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setFilterMode(item.id)}
                          className={`rounded-full px-3.5 py-2 text-xs font-bold uppercase tracking-wide transition ${
                            isActive
                              ? "bg-portal-green text-white shadow-md shadow-portal-green/25"
                              : "border border-slate-200 bg-white text-slate-700 hover:border-portal-green/30 hover:text-portal-green"
                          }`}
                        >
                          {item.label}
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
                  {filtered.length === announcements.length
                    ? "Notices match your filters."
                    : "Notices shown after search and filters."}
                </p>
                <div className="mt-4 flex flex-wrap gap-3 text-xs font-semibold text-slate-500">
                  <span>
                    Pinned:{" "}
                    <span className="tabular-nums text-slate-800">{pinnedCount}</span>
                  </span>
                  <span className="text-slate-300">·</span>
                  <span>
                    Important:{" "}
                    <span className="tabular-nums text-slate-800">
                      {importantCount}
                    </span>
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-dashed border-slate-200 bg-white/80 p-5 text-sm text-slate-600">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-portal-green">
                  Legend
                </p>
                <ul className="mt-3 space-y-2.5">
                  <li className="flex items-center gap-2">
                    <span className="inline-flex h-2 w-2 rounded-full bg-amber-400" />
                    <span>Pinned — stays at the top of the list</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="inline-flex h-2 w-2 rounded-full bg-red-500" />
                    <span>Important — needs attention soon</span>
                  </li>
                </ul>
              </div>
            </aside>

            <section className="min-w-0">
              <div className="flex flex-col gap-2 border-b border-slate-200/90 pb-6 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-green">
                    Recent notices
                  </p>
                </div>
                <p className="text-sm text-slate-500">
                  Showing {filtered.length} of {announcements.length} results
                </p>
              </div>

              <div className="mt-8 space-y-5">
                {loadError ? (
                  <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center text-sm font-medium leading-relaxed text-red-800">
                    Announcements are unavailable right now. Please try again later.
                  </div>
                ) : announcements.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-8 py-14 text-center text-sm leading-relaxed text-slate-600">
                    No announcements are available right now.
                  </div>
                ) : filtered.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-8 py-14 text-center">
                    <p className="text-lg font-extrabold text-slate-900">
                      No matching results found
                    </p>
                    <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-600">
                      Clear search or set filters to “All” to see every notice.
                    </p>
                  </div>
                ) : (
                  filtered.map((announcement) => (
                    <article
                      key={announcement.id}
                      className={`group overflow-hidden rounded-2xl border bg-white shadow-sm transition hover:border-portal-green/25 hover:shadow-[0_16px_40px_rgba(0,77,38,0.08)] ${
                        announcement.important
                          ? "border-l-[3px] border-l-red-500 border-t border-r border-b border-slate-200/90"
                          : "border border-slate-200/90"
                      }`}
                    >
                      <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap gap-2">
                            {announcement.pinned ? (
                              <span className="rounded-full bg-amber-100 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-900">
                                Pinned
                              </span>
                            ) : null}
                            {announcement.important ? (
                              <span className="rounded-full bg-red-100 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-red-800">
                                Important
                              </span>
                            ) : null}
                          </div>
                          <h3 className="mt-4 text-xl font-extrabold leading-snug text-slate-900 sm:text-2xl">
                            {announcement.title}
                          </h3>
                          <p className="mt-3 text-sm leading-relaxed text-slate-600">
                            {announcement.summary}
                          </p>
                        </div>
                        <div className="shrink-0 rounded-xl border border-slate-200 bg-[#f8fafc] px-4 py-3 text-center sm:text-right">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            Published
                          </p>
                          <p className="mt-1 text-sm font-semibold text-slate-800">
                            {announcement.publishedAt}
                          </p>
                        </div>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
