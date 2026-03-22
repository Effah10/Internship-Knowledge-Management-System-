import { PageHeader } from "@/components/layout/page-header";

export default function LoadingAnnouncementsPage() {
  return (
    <div className="content-shell">
      <PageHeader
        eyebrow="Announcements"
        title="Training Unit notices, reminders, and deadline updates."
        description="Stay informed about important internship deadlines, attachment notices, reporting reminders, and official updates from the Training Unit."
      />

      <section className="grid gap-6 xl:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="card-surface border-brand-green/10 p-6 sm:p-7">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-brand-gold">
            Notice Board
          </p>
          <h2 className="mt-3 text-2xl font-semibold text-brand-ink">
            Official student updates
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Loading announcements...
          </p>
        </aside>

        <section className="space-y-4">
          <div className="rounded-[1.85rem] border border-brand-green/10 bg-white p-6 text-sm text-slate-600 shadow-card">
            Loading the latest Training Unit notices...
          </div>
        </section>
      </section>
    </div>
  );
}
