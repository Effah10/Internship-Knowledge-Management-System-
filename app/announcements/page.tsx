import { PageHeader } from "@/components/layout/page-header";
import { getAllAnnouncements } from "@/services/announcements.service";
import type { Announcement } from "@/lib/types/entities";

export default async function AnnouncementsPage() {
  let orderedAnnouncements: Announcement[] = [];
  let hasLoadError = false;

  try {
    orderedAnnouncements = await getAllAnnouncements({ throwOnError: true });
  } catch (error) {
    hasLoadError = true;
    console.error("[announcements.page] Failed to load announcements:", error);
  }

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
            This section captures training unit notices such as deadlines,
            reminders, attachment updates, and other important student-facing
            communication.
          </p>

          <div className="mt-6 rounded-[1.5rem] border border-brand-green/10 bg-brand-mist p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-gold">
              Total Notices
            </p>
            <p className="mt-3 text-3xl font-semibold text-brand-green">
              {orderedAnnouncements.length}
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Published Training Unit notices currently available to students.
            </p>
          </div>

          <div className="mt-6 space-y-3">
            <div className="rounded-[1.2rem] border border-brand-gold/20 bg-[#fbf6e7] px-4 py-3 text-sm font-semibold text-brand-ink">
              `Pinned` notices stay at the top
            </div>
            <div className="rounded-[1.2rem] border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
              `Important` notices need immediate attention
            </div>
          </div>
        </aside>

        <section className="space-y-5">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-brand-gold">
              Recent Notices
            </p>
            <h2 className="mt-2 text-3xl font-semibold text-brand-ink">
              Training Unit announcements
            </h2>
          </div>

          <div className="space-y-4">
            {hasLoadError ? (
              <div className="rounded-[1.85rem] border border-red-200 bg-red-50 p-6 text-sm leading-7 text-red-700 shadow-card">
                Announcements are unavailable right now. Please try again later.
              </div>
            ) : orderedAnnouncements.length === 0 ? (
              <div className="rounded-[1.85rem] border border-brand-green/10 bg-white p-6 text-sm leading-7 text-slate-600 shadow-card">
                No announcements are available right now.
              </div>
            ) : (
              orderedAnnouncements.map((announcement) => (
                <article
                  key={announcement.id}
                  className="rounded-[1.85rem] border border-brand-green/10 bg-white p-6 shadow-card transition hover:-translate-y-1 hover:border-brand-gold/40 hover:shadow-[0_22px_40px_rgba(16,69,40,0.10)]"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="max-w-3xl">
                      <div className="flex flex-wrap gap-2">
                        {announcement.pinned ? (
                          <span className="rounded-full border border-brand-gold/20 bg-[#fbf6e7] px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
                            Pinned
                          </span>
                        ) : null}
                        {announcement.important ? (
                          <span className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-red-600">
                            Important
                          </span>
                        ) : null}
                      </div>

                      <h2 className="mt-4 text-2xl font-semibold text-brand-ink">
                        {announcement.title}
                      </h2>
                      <p className="mt-3 text-sm leading-7 text-slate-600">
                        {announcement.summary}
                      </p>
                    </div>

                    <div className="shrink-0 rounded-[1.2rem] border border-brand-green/10 bg-brand-surface px-4 py-3 text-sm font-semibold text-slate-500">
                      {announcement.publishedAt}
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
      </section>
    </div>
  );
}
