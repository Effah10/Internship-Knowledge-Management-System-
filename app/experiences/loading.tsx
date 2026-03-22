import { PageHeader } from "@/components/layout/page-header";

export default function LoadingExperiencesPage() {
  return (
    <div className="content-shell">
      <PageHeader
        eyebrow="Past Student Experiences"
        title="Reusable student internship knowledge from previous cohorts."
        description="This section preserves what earlier students learnt in the field so new students can prepare better, avoid common mistakes, and make stronger placement decisions."
      />

      <section className="grid gap-6 xl:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="card-surface border-brand-green/10 p-6 sm:p-7">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-brand-gold">
            Knowledge Reuse
          </p>
          <h2 className="mt-3 text-2xl font-semibold text-brand-ink">
            Experience passed forward
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Loading shared experience records...
          </p>
        </aside>

        <section className="space-y-4">
          <div className="card-surface border-brand-green/10 p-8 text-center">
            <h3 className="text-2xl font-semibold text-brand-ink">
              Loading experiences
            </h3>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Fetching the latest published student experiences.
            </p>
          </div>
        </section>
      </section>
    </div>
  );
}
