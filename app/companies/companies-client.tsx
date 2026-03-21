"use client";

import { useMemo, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import type { Company } from "@/lib/types/entities";

const allIndustries = "All Industries";
const allLocations = "All Locations";

type CompaniesClientPageProps = {
  companies: Company[];
};

export function CompaniesClientPage({ companies }: CompaniesClientPageProps) {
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
        company.notes.toLowerCase().includes(normalizedQuery);

      const matchesIndustry =
        industryFilter === allIndustries || company.industry === industryFilter;
      const matchesLocation =
        locationFilter === allLocations || company.location === locationFilter;

      return matchesQuery && matchesIndustry && matchesLocation;
    });
  }, [companies, industryFilter, locationFilter, query]);

  return (
    <div className="content-shell">
      <PageHeader
        eyebrow="Company Directory"
        title="Placement opportunities organised by company, industry, and location."
        description="Search realistic internship destinations, filter by sector or city, and review previous acceptance history before applying."
      />

      <section className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="card-surface border-brand-green/10 p-6 sm:p-7">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-brand-gold">
            Search and Filters
          </p>
          <h2 className="mt-3 text-2xl font-semibold text-brand-ink">
            Find a suitable host company
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Search by company name, industry, location, or placement advice,
            then narrow the directory using filter controls.
          </p>

          <label className="mt-6 block">
            <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
              Search companies
            </span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search mining, Accra, energy, safety..."
              className="w-full rounded-2xl border border-brand-green/15 bg-brand-mist px-4 py-3 text-sm text-brand-ink outline-none transition placeholder:text-slate-400 focus:border-brand-gold/60 focus:bg-white"
            />
          </label>

          <label className="mt-5 block">
            <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
              Industry
            </span>
            <select
              value={industryFilter}
              onChange={(event) => setIndustryFilter(event.target.value)}
              className="w-full rounded-2xl border border-brand-green/15 bg-white px-4 py-3 text-sm text-brand-ink outline-none transition focus:border-brand-gold/60"
            >
              {industries.map((industry) => (
                <option key={industry} value={industry}>
                  {industry}
                </option>
              ))}
            </select>
          </label>

          <label className="mt-5 block">
            <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
              Location
            </span>
            <select
              value={locationFilter}
              onChange={(event) => setLocationFilter(event.target.value)}
              className="w-full rounded-2xl border border-brand-green/15 bg-white px-4 py-3 text-sm text-brand-ink outline-none transition focus:border-brand-gold/60"
            >
              {locations.map((location) => (
                <option key={location} value={location}>
                  {location}
                </option>
              ))}
            </select>
          </label>

          <div className="mt-6 rounded-[1.5rem] border border-brand-green/10 bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-gold">
              Directory Size
            </p>
            <p className="mt-3 text-3xl font-semibold text-brand-green">
              {filteredCompanies.length}
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Companies currently matching your search and filter criteria.
            </p>
          </div>
        </aside>

        <section className="space-y-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-brand-gold">
                Directory Listing
              </p>
              <h2 className="mt-2 text-3xl font-semibold text-brand-ink">
                Internship-ready companies
              </h2>
            </div>
            <p className="text-sm text-slate-500">
              Filter by industry or location to narrow the list
            </p>
          </div>

          {filteredCompanies.length === 0 ? (
            <div className="card-surface border-brand-green/10 p-8 text-center">
              <h3 className="text-2xl font-semibold text-brand-ink">
                No companies match that filter
              </h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                Try a broader keyword or reset one of the dropdown filters.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              {filteredCompanies.map((company) => (
                <article
                  key={company.id}
                  className="rounded-[1.85rem] border border-brand-green/10 bg-white p-6 shadow-card transition hover:-translate-y-1 hover:border-brand-gold/40 hover:shadow-[0_22px_40px_rgba(16,69,40,0.10)]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
                        {company.industry}
                      </p>
                      <h3 className="mt-2 text-2xl font-semibold text-brand-ink">
                        {company.name}
                      </h3>
                    </div>
                    <span className="rounded-full bg-brand-mist px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-brand-green">
                      {company.location}
                    </span>
                  </div>

                  <div className="mt-5 grid gap-4 rounded-[1.35rem] border border-brand-green/10 bg-brand-surface p-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                        Previous Acceptance
                      </p>
                      <p className="mt-2 text-sm font-semibold text-brand-green">
                        {company.previousInternshipAcceptance}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                        Location
                      </p>
                      <p className="mt-2 text-sm font-semibold text-brand-ink">
                        {company.location}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                      Notes and Advice
                    </p>
                    <p className="mt-3 text-sm leading-7 text-slate-600">
                      {company.notes}
                    </p>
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
