import { PageHeader } from "@/components/layout/page-header";

export default function LoadingTemplatesPage() {
  return (
    <div className="content-shell">
      <PageHeader
        eyebrow="Templates & Resources"
        title="Reusable templates and guides that support every stage of internship preparation."
        description="Browse core student resources, open mock guides, and download template files for applications, reporting, and official requests."
      />

      <section className="grid gap-6 xl:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="card-surface border-brand-green/10 p-6 sm:p-7">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-brand-gold">
            Resource Categories
          </p>
          <h2 className="mt-3 text-2xl font-semibold text-brand-ink">
            Core student tools
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Loading templates and guides...
          </p>
        </aside>

        <section className="space-y-4">
          <div className="card-surface border-brand-green/10 p-8 text-center">
            <h3 className="text-2xl font-semibold text-brand-ink">
              Loading resources
            </h3>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Fetching the latest templates and guides.
            </p>
          </div>
        </section>
      </section>
    </div>
  );
}
