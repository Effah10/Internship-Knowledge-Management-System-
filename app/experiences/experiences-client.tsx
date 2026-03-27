"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PortalPageHero } from "@/components/layout/portal-page-hero";
import { useAuthSession } from "@/lib/hooks/use-auth-session";
import type { Experience } from "@/lib/types/entities";

const allCompanies = "All companies";

type ExperiencesClientPageProps = {
  experiences: Experience[];
  loadError?: boolean;
};

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function ExperiencesClientPage({
  experiences,
  loadError = false,
}: ExperiencesClientPageProps) {
  const [query, setQuery] = useState("");
  const [companyFilter, setCompanyFilter] = useState(allCompanies);
  const { loading: sessionLoading, role: sessionRole } = useAuthSession();

  const companies = useMemo(() => {
    const unique = [...new Set(experiences.map((e) => e.company))].sort();
    return [allCompanies, ...unique];
  }, [experiences]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return experiences.filter((e) => {
      const companyOk =
        companyFilter === allCompanies || e.company === companyFilter;
      const qOk =
        q.length === 0 ||
        e.studentName.toLowerCase().includes(q) ||
        e.company.toLowerCase().includes(q) ||
        e.role.toLowerCase().includes(q) ||
        e.lessonsLearnt.toLowerCase().includes(q) ||
        e.challengesFaced.toLowerCase().includes(q) ||
        e.advice.toLowerCase().includes(q) ||
        (e.status ?? "").toLowerCase().includes(q);
      return companyOk && qOk;
    });
  }, [experiences, query, companyFilter]);

  return (
    <div className="space-y-0">
      <PortalPageHero
        eyebrow="Peer Insights"
        title="Past Student Experiences"
        description="Learn from real internship journeys. Explore experiences shared by previous students, including lessons learnt, challenges faced, and practical advice to guide your own path."
        watermark="EX"
      />

      <div className="relative z-10 bg-[#f8fafc] pb-16 pt-8 sm:pb-20">
        <div className="page-shell">
          {loadError ? (
            <div
              role="alert"
              className="mb-8 rounded-2xl border border-red-200/90 bg-red-50 px-4 py-3 text-sm text-red-900"
            >
              Experiences are unavailable right now. Please try again later.
            </div>
          ) : null}

          <div className="grid gap-8 xl:grid-cols-[minmax(0,300px)_minmax(0,1fr)] xl:gap-10">
            <aside className="h-fit space-y-6 xl:sticky xl:top-24">
              <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_12px_40px_rgba(0,77,38,0.06)] sm:p-7">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-green">
                  Explore
                </p>
                <h2 className="mt-3 text-lg font-extrabold text-slate-900">
                  Search & company
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  Filter shared records to focus on a host organisation or phrase.
                </p>

                <label className="mt-6 block">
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
                      placeholder="Search student, company, role, lessons, status..."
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

                <label className="mt-5 block">
                  <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Company
                  </span>
                  <select
                    value={companyFilter}
                    onChange={(e) => setCompanyFilter(e.target.value)}
                    className="w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-portal-green/40 focus:ring-2 focus:ring-portal-green/15"
                  >
                    {companies.map((c) => (
                      <option key={c} value={c}>
                        {c === allCompanies ? "All companies" : c}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-gradient-to-br from-white to-slate-50 p-6 shadow-sm sm:p-7">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-green">
                  Shared records
                </p>
                <p className="mt-4 text-4xl font-extrabold tabular-nums text-slate-900">
                  {filtered.length}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {filtered.length === experiences.length
                    ? "Experiences match your filters."
                    : "Stories shown after search and company filter."}
                </p>
              </div>

              <div className="rounded-2xl border border-dashed border-slate-200 bg-white/80 p-5 text-sm text-slate-600">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-portal-green">
                  In each story
                </p>
                <ul className="mt-3 space-y-2.5 leading-relaxed">
                  <li className="flex gap-2">
                    <span className="text-portal-green" aria-hidden>
                      →
                    </span>
                    Workplace lessons
                  </li>
                  <li className="flex gap-2">
                    <span className="text-portal-green" aria-hidden>
                      →
                    </span>
                    Challenges faced
                  </li>
                  <li className="flex gap-2">
                    <span className="text-portal-green" aria-hidden>
                      →
                    </span>
                    Advice for you
                  </li>
                </ul>
              </div>
            </aside>

            <section className="min-w-0">
              <div className="flex flex-col gap-2 border-b border-slate-200/90 pb-6 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-green">
                    Experience library
                  </p>
                </div>
                <div className="flex flex-col gap-3 sm:items-end">
                  <p className="text-sm text-slate-500">
                    Showing {filtered.length} of {experiences.length} results
                  </p>
                  {!sessionLoading && sessionRole === "student" ? (
                    <Link
                      href="/student/submit-experience"
                      className="inline-flex items-center justify-center rounded-full bg-portal-green px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-portal-green-dark"
                    >
                      Submit Experience
                    </Link>
                  ) : null}
                </div>
              </div>

              {filtered.length === 0 ? (
                <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-8 py-14 text-center">
                  <p className="text-lg font-extrabold text-slate-900">
                    No matching results found
                  </p>
                  <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-600">
                    Try a different keyword or set company to “All companies”.
                  </p>
                </div>
              ) : (
                <ul className="mt-8 space-y-6">
                  {filtered.map((experience) => (
                    <li key={experience.id}>
                      <article className="group overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition hover:border-portal-green/25 hover:shadow-[0_20px_48px_rgba(0,77,38,0.08)]">
                        <div className="flex flex-col gap-5 border-b border-slate-100 bg-gradient-to-r from-[#f8fafc] to-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                          <div className="flex min-w-0 items-start gap-4">
                            <span
                              className="mt-1 hidden h-14 w-1.5 shrink-0 rounded-full bg-portal-green/25 transition group-hover:bg-portal-green sm:block"
                              aria-hidden
                            />
                            <div
                              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white text-base font-extrabold text-portal-green shadow-sm"
                              aria-hidden
                            >
                              {initials(experience.studentName)}
                            </div>
                            <div className="min-w-0">
                              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                                {experience.company}
                              </p>
                              <h3 className="mt-1 text-xl font-extrabold leading-snug text-slate-900">
                                {experience.role}
                              </h3>
                              <p className="mt-2 text-sm font-medium text-slate-600">
                                Shared by {experience.studentName}
                              </p>
                            </div>
                          </div>
                          <span className="shrink-0 self-start rounded-full bg-[#e8e8ea] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-700 sm:self-center">
                            {experience.status ?? "draft"}
                          </span>
                        </div>

                        <div className="grid gap-4 p-5 sm:grid-cols-1 lg:grid-cols-3 lg:gap-0 lg:divide-x lg:divide-slate-100 sm:p-6">
                          <div className="lg:pr-5">
                            <p className="text-[11px] font-bold uppercase tracking-wide text-portal-green">
                              Lessons learnt
                            </p>
                            <p className="mt-3 text-sm leading-relaxed text-slate-600">
                              {experience.lessonsLearnt}
                            </p>
                          </div>
                          <div className="lg:px-5">
                            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                              Challenges faced
                            </p>
                            <p className="mt-3 text-sm leading-relaxed text-slate-600">
                              {experience.challengesFaced}
                            </p>
                          </div>
                          <div className="rounded-xl border border-portal-green/15 bg-[#f0faf5] p-4 lg:pl-5">
                            <p className="text-[11px] font-bold uppercase tracking-wide text-portal-green">
                              Advice for you
                            </p>
                            <p className="mt-3 text-sm font-medium leading-relaxed text-slate-800">
                              {experience.advice}
                            </p>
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
