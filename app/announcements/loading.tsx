import { PortalPageHero } from "@/components/layout/portal-page-hero";

export default function LoadingAnnouncementsPage() {
  return (
    <div className="space-y-0">
      <PortalPageHero
        eyebrow="Announcements"
        title="Training Unit notices and deadlines"
        description="Loading the latest notices from the Training Unit."
        watermark="AN"
      />

      <div className="relative z-10 bg-[#f8fafc] pb-16 pt-8 sm:pb-20">
        <div className="page-shell">
          <div className="grid gap-8 xl:grid-cols-[minmax(0,300px)_minmax(0,1fr)] xl:gap-10">
            <aside className="space-y-6">
              <div className="h-56 animate-pulse rounded-2xl border border-slate-200/90 bg-white shadow-sm" />
              <div className="h-36 animate-pulse rounded-2xl border border-slate-200/80 bg-slate-100/80" />
              <div className="h-28 animate-pulse rounded-2xl border border-dashed border-slate-200 bg-white/80" />
            </aside>
            <section className="space-y-4">
              <div className="h-10 w-2/3 max-w-md animate-pulse rounded-lg bg-slate-200/90" />
              <div className="h-40 animate-pulse rounded-2xl border border-slate-200/90 bg-white" />
              <div className="h-40 animate-pulse rounded-2xl border border-slate-200/90 bg-white" />
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
