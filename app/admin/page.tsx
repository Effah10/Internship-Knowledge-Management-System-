import { PageHeader } from "@/components/layout/page-header";
import { SectionCard } from "@/components/ui/section-card";
import {
  announcements,
  companies,
  dashboardStats,
  knowledgeArticles,
  templates,
} from "@/data/mock-data";

export default function AdminPage() {
  return (
    <div className="content-shell">
      <PageHeader
        eyebrow="Admin Dashboard"
        title="Manage institutional internship knowledge from a central workspace."
        description="The admin area is structured for role-based management of articles, companies, templates, experiences, and announcements."
      />

      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {dashboardStats.map((stat) => (
          <div key={stat.label} className="card-surface panel-tint p-6">
            <p className="text-sm uppercase tracking-[0.2em] text-slate-500">
              {stat.label}
            </p>
            <p className="mt-3 text-3xl font-semibold text-brand-ink">
              {stat.value}
            </p>
          </div>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="card-surface panel-tint p-5">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand-gold">
            Management
          </p>
          <div className="mt-4 space-y-3 text-sm font-medium text-slate-700">
            <div className="rounded-2xl border border-brand-gold/20 bg-brand-mist px-4 py-3 text-brand-green">
              Knowledge Articles
            </div>
            <div className="rounded-2xl px-4 py-3">Companies</div>
            <div className="rounded-2xl px-4 py-3">Templates</div>
            <div className="rounded-2xl px-4 py-3">Experiences</div>
            <div className="rounded-2xl px-4 py-3">Announcements</div>
          </div>
        </aside>

        <div className="space-y-6">
          <SectionCard
            title="Content Management Overview"
            description="Placeholder tables and forms for CRUD operations."
          >
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-brand-green/10 bg-brand-surface p-4">
                <p className="text-sm font-semibold text-brand-ink">Articles</p>
                <p className="mt-2 text-sm text-slate-600">
                  {knowledgeArticles.length} article records prepared for admin
                  management.
                </p>
              </div>
              <div className="rounded-2xl border border-brand-green/10 bg-brand-surface p-4">
                <p className="text-sm font-semibold text-brand-ink">Companies</p>
                <p className="mt-2 text-sm text-slate-600">
                  {companies.length} company entries available for editing.
                </p>
              </div>
              <div className="rounded-2xl border border-brand-green/10 bg-brand-surface p-4">
                <p className="text-sm font-semibold text-brand-ink">Templates</p>
                <p className="mt-2 text-sm text-slate-600">
                  {templates.length} downloadable resources prepared in the
                  library.
                </p>
              </div>
              <div className="rounded-2xl border border-brand-green/10 bg-brand-surface p-4">
                <p className="text-sm font-semibold text-brand-ink">
                  Announcements
                </p>
                <p className="mt-2 text-sm text-slate-600">
                  {announcements.length} notices ready for publishing workflows.
                </p>
              </div>
            </div>
          </SectionCard>

          <SectionCard
            title="Create or Edit Resource"
            description="Placeholder form shell for future data operations."
          >
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-brand-green/15 bg-brand-mist px-4 py-3 text-sm text-slate-500">
                Title
              </div>
              <div className="rounded-2xl border border-brand-green/15 bg-brand-mist px-4 py-3 text-sm text-slate-500">
                Category or Type
              </div>
              <div className="rounded-2xl border border-brand-green/15 bg-brand-mist px-4 py-3 text-sm text-slate-500 md:col-span-2">
                Summary or description
              </div>
            </div>
          </SectionCard>
        </div>
      </section>
    </div>
  );
}
