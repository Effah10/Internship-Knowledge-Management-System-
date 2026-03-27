import Link from "next/link";
import { PortalPageHero } from "@/components/layout/portal-page-hero";

export function AdminStudentNotice() {
  return (
    <div className="space-y-0">
      <PortalPageHero
        eyebrow="Student Portal"
        title="Suggest a resource"
        description="This student workflow is for student accounts. Admins manage resources in the admin portal."
        watermark="SP"
      />
      <div className="bg-[#f8fafc] pb-16 pt-8 sm:pb-20">
        <div className="page-shell">
          <div className="mx-auto max-w-3xl rounded-3xl border border-slate-200/90 bg-white p-8 text-center shadow-[0_16px_48px_rgba(0,77,38,0.08)]">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-green">
              Admin session
            </p>
            <h2 className="mt-3 text-2xl font-extrabold text-slate-900">
              Student resource suggestions are not available for admin accounts
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">
              Use the admin templates area to upload or publish resources, or return
              to the public catalogue.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/admin/templates"
                className="inline-flex items-center justify-center rounded-full bg-portal-green px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-portal-green-dark"
              >
                Admin templates
              </Link>
              <Link
                href="/templates"
                className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-portal-green/30 hover:text-portal-green"
              >
                Back to catalogue
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
