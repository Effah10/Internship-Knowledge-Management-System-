"use client";

import { useMemo, useState } from "react";
import { PortalPageHero } from "@/components/layout/portal-page-hero";
import type { Company } from "@/lib/types/entities";

const allIndustries = "All Industries";
const allLocations = "All Locations";

type CompaniesClientPageProps = {
  companies: Company[];
  loadError?: boolean;
};

export function CompaniesClientPage({ companies, loadError = false }: CompaniesClientPageProps) {
  const [query, setQuery] = useState("");
  const [industryFilter, setIndustryFilter] = useState(allIndustries);
  const [locationFilter, setLocationFilter] = useState(allLocations);

  const industries = useMemo(
    () => [allIndustries, ...new Set(companies.map((company) => company.industry))],
    [companies],
  );

  const locations = useMemo(
    () => [allLocations, ...new Set(companies.map((company) => company.location))],
    [companies],
  );

  const filteredCompanies = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return companies.filter((company) => {
      const matchesQuery =
        normalizedQuery.length === 0 ||
        company.name.toLowerCase().includes(normalizedQuery) ||
        company.industry.toLowerCase().includes(normalizedQuery) ||
        company.location.toLowerCase().includes(normalizedQuery) ||
        company.notes.toLowerCase().includes(normalizedQuery) ||
        (company.contactInfo ?? "").toLowerCase().includes(normalizedQuery);

      const matchesIndustry =
        industryFilter === allIndustries || company.industry === industryFilter;
      const matchesLocation =
        locationFilter === allLocations || company.location === locationFilter;

      return matchesQuery && matchesIndustry && matchesLocation;
    });
  }, [companies, industryFilter, locationFilter, query]);

  return (
    <div className="space-y-0">
      <PortalPageHero
        eyebrow="Opportunities"
        title="Company Directory"
        description="Discover verified organisations offering internship opportunities. Filter by industry or location, and explore insights from past placements to help you make informed decisions."
        watermark="CO"
      />

      <div className="relative z-10 bg-[#f8fafc] pb-16 pt-8 sm:pb-20">
        <div className="page-shell">
          {loadError ? (
            <div
              role="alert"
              className="mb-8 rounded-2xl border border-red-200/90 bg-red-50 px-4 py-3 text-sm text-red-900"
            >
              Companies are unavailable right now. Please try again later.
            </div>
          ) : null}

          <div className="grid gap-8 xl:grid-cols-[minmax(0,300px)_minmax(0,1fr)] xl:gap-10">
            <aside className="h-fit space-y-6 xl:sticky xl:top-24">
              <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_12px_40px_rgba(0,77,38,0.06)] sm:p-7">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-green">
                  Search & filters
                </p>
                <h2 className="mt-3 text-lg font-extrabold text-slate-900">
                  Narrow the directory
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  Match companies by keyword, then refine with industry and
                  location.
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
                      onChange={(event) => setQuery(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Escape") {
                          setQuery("");
                        }
                      }}
                      placeholder="Search name, industry, location, notes, contact..."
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
                    Industry
                  </span>
                  <select
                    value={industryFilter}
                    onChange={(event) => setIndustryFilter(event.target.value)}
                    className="w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-portal-green/40 focus:ring-2 focus:ring-portal-green/15"
                  >
                    {industries.map((industry) => (
                      <option key={industry} value={industry}>
                        {industry}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="mt-5 block">
                  <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Location
                  </span>
                  <select
                    value={locationFilter}
                    onChange={(event) => setLocationFilter(event.target.value)}
                    className="w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-portal-green/40 focus:ring-2 focus:ring-portal-green/15"
                  >
                    {locations.map((location) => (
                      <option key={location} value={location}>
                        {location}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-gradient-to-br from-white to-slate-50 p-6 shadow-sm sm:p-7">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-green">
                  Matches
                </p>
                <p className="mt-4 text-4xl font-extrabold tabular-nums text-slate-900">
                  {filteredCompanies.length}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Companies listed with your current search and filters.
                </p>
              </div>
            </aside>

            <section className="min-w-0">
              <div className="flex flex-col gap-2 border-b border-slate-200/90 pb-6 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-green">
                    Directory
                  </p>
                </div>
                <p className="text-sm text-slate-500">
                  Showing {filteredCompanies.length} of {companies.length} results
                </p>
              </div>

              {filteredCompanies.length === 0 ? (
                <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-8 py-14 text-center">
                  <p className="text-lg font-extrabold text-slate-900">
                    No matching results found
                  </p>
                  <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-600">
                    Try a broader keyword or reset industry and location filters.
                  </p>
                </div>
              ) : (
                <ul className="mt-8 space-y-4">
                  {filteredCompanies.map((company) => (
                    <li key={company.id}>
                      <article className="group rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition hover:border-portal-green/25 hover:shadow-[0_16px_40px_rgba(0,77,38,0.08)] sm:p-6">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                          <div className="flex min-w-0 gap-4">
                            <span
                              className="mt-1 hidden h-14 w-1.5 shrink-0 rounded-full bg-portal-green/25 transition group-hover:bg-portal-green sm:block"
                              aria-hidden
                            />
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2 gap-y-1">
                                <span className="rounded-full bg-[#e8e8ea] px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-slate-800">
                                  {company.industry}
                                </span>
                                <span className="rounded-full border border-slate-200/90 bg-slate-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-slate-800">
                                  {company.location}
                                </span>
                              </div>
                              <h3 className="mt-3 text-xl font-extrabold leading-snug text-slate-900">
                                {company.name}
                              </h3>
                            </div>
                          </div>
                        </div>

                        <div className="mt-5 grid gap-4 rounded-xl border border-slate-100 bg-[#f8fafc] p-4 sm:grid-cols-2">
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                              Previous acceptance
                            </p>
                            <p className="mt-2 text-sm font-semibold text-portal-green">
                              {company.previousInternshipAcceptance}
                            </p>
                          </div>
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                              Location
                            </p>
                            <p className="mt-2 text-sm font-semibold text-slate-800">
                              {company.location}
                            </p>
                          </div>
                          <div className="sm:col-span-2">
                            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                              Contact info
                            </p>
                            <p className="mt-2 text-sm font-semibold text-slate-800">
                              {company.contactInfo || "Not provided"}
                            </p>
                          </div>
                        </div>

                        <div className="mt-5 border-t border-slate-100 pt-5">
                          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                            Notes & advice
                          </p>
                          <p className="mt-2 text-sm leading-relaxed text-slate-600">
                            {company.notes}
                          </p>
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
