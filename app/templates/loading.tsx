import { PortalPageHero } from "@/components/layout/portal-page-hero";

export default function LoadingTemplatesPage() {
  return (
    <div className="space-y-0">
      <PortalPageHero
        eyebrow="Templates & resources"
        title="Documents and guides for every internship stage"
        description="Loading templates and guides from the Training Unit library."
        watermark="TM"
      />

      <div className="relative z-10 bg-[#f8fafc] pb-16 pt-8 sm:pb-20">
        <div className="page-shell">
          <div className="grid gap-8 xl:grid-cols-[minmax(0,300px)_minmax(0,1fr)] xl:gap-10">
            <aside className="space-y-6">
              <div className="h-56 animate-pulse rounded-2xl border border-slate-200/90 bg-white shadow-sm" />
              <div className="h-36 animate-pulse rounded-2xl border border-slate-200/80 bg-slate-100/80" />
            </aside>
            <section className="grid gap-5 sm:grid-cols-2 2xl:grid-cols-3">
              <div className="h-10 w-3/4 animate-pulse rounded-lg bg-slate-200/90 sm:col-span-2 2xl:col-span-3" />
              <div className="h-64 animate-pulse rounded-2xl border border-slate-200/90 bg-white sm:col-span-2 2xl:col-span-1" />
              <div className="h-64 animate-pulse rounded-2xl border border-slate-200/90 bg-white" />
              <div className="h-64 animate-pulse rounded-2xl border border-slate-200/90 bg-white" />
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
