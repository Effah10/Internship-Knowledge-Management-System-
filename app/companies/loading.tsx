import { PageHeader } from "@/components/layout/page-header";

export default function LoadingCompaniesPage() {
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
            Loading company directory...
          </p>
        </aside>

        <section className="space-y-4">
          <div className="card-surface border-brand-green/10 p-8 text-center">
            <h3 className="text-2xl font-semibold text-brand-ink">
              Loading companies
            </h3>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Fetching the latest company directory.
            </p>
          </div>
        </section>
      </section>
    </div>
  );
}
