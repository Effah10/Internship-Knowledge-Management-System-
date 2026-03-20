import { PageHeader } from "@/components/layout/page-header";
import { SectionCard } from "@/components/ui/section-card";
import { announcements } from "@/data/mock-data";

export default function AnnouncementsPage() {
  return (
    <div className="content-shell">
      <PageHeader
        eyebrow="Announcements"
        title="Training Unit notices organised for easy student access."
        description="This route is ready for future admin publishing workflows and announcement history backed by Supabase."
      />

      <SectionCard
        title="Recent Notices"
        description="Mock announcements for the prototype."
      >
        <div className="space-y-4">
          {announcements.map((announcement) => (
            <article
              key={announcement.id}
              className="rounded-2xl border border-brand-green/10 bg-brand-surface p-5"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-brand-ink">
                    {announcement.title}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {announcement.summary}
                  </p>
                </div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                  {announcement.publishedAt}
                </p>
              </div>
            </article>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}
