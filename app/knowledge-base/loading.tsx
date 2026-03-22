import { PageHeader } from "@/components/layout/page-header";

export default function LoadingKnowledgeBasePage() {
  return (
    <div className="content-shell">
      <PageHeader
        eyebrow="Knowledge Base"
        title="The core library for internship guidance, templates, rules, and support."
        description="Search official training unit knowledge, filter by topic, and open detailed article pages for reusable guidance across the internship journey."
      />

      <section className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="card-surface border-brand-green/10 p-6 sm:p-7">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-brand-gold">
            Search
          </p>
          <h2 className="mt-3 text-2xl font-semibold text-brand-ink">
            Find what you need quickly
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Loading knowledge articles...
          </p>
        </aside>

        <section className="space-y-4">
          <div className="card-surface border-brand-green/10 p-8 text-center">
            <h3 className="text-2xl font-semibold text-brand-ink">
              Loading articles
            </h3>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Fetching the latest knowledge base content.
            </p>
          </div>
        </section>
      </section>
    </div>
  );
}
