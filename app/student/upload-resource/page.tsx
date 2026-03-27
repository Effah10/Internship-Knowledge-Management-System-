import { requireStudentRoute } from "@/lib/auth/require-student";
import { AdminStudentNotice } from "@/components/student/admin-student-notice";
import { UploadResourceForm } from "@/app/student/upload-resource/upload-resource-form";
import { StudentPortalShell } from "@/components/layout/student-portal-shell";
import { PendingSubmissionsSection } from "@/app/student/upload-resource/pending-submissions-section";

export const dynamic = "force-dynamic";

export default async function UploadResourcePage() {
  const gate = await requireStudentRoute();
  if (gate.kind === "admin") {
    return <AdminStudentNotice />;
  }

  return (
    <StudentPortalShell
      title="Suggest a resource"
      description="Propose a document for the library. Your file is saved for review first—it does not appear on the public Templates page until the Training Unit approves and publishes it like any other catalogue item."
    >
      <div className="relative mx-auto max-w-6xl">
        <div
          className="pointer-events-none absolute inset-0 -mx-4 opacity-70 sm:-mx-8"
          aria-hidden
        >
          <div className="absolute left-0 top-0 h-52 w-52 rounded-full bg-white blur-3xl" />
          <div className="absolute right-0 top-20 h-72 w-72 rounded-full bg-portal-green-light/10 blur-3xl" />
        </div>

        <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(280px,320px)] lg:items-start">
          <UploadResourceForm />
          <aside className="space-y-5 lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-[28px] border border-portal-green/15 bg-gradient-to-br from-portal-green via-[#00572b] to-portal-green-dark p-6 text-white shadow-[0_20px_50px_rgba(0,77,38,0.18)]">
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-white/75">
                How it works
              </p>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-white/90">
                <li className="flex gap-2">
                  <span className="text-brand-gold" aria-hidden>
                    1.
                  </span>
                  You submit a title, description, and file.
                </li>
                <li className="flex gap-2">
                  <span className="text-brand-gold" aria-hidden>
                    2.
                  </span>
                  Your entry is queued as pending for the Training Unit.
                </li>
                <li className="flex gap-2">
                  <span className="text-brand-gold" aria-hidden>
                    3.
                  </span>
                  After approval, it can be published to the same catalogue you see under Templates.
                </li>
              </ul>
            </div>
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 text-sm shadow-sm">
              <p className="font-semibold text-slate-900">Why it is not on Templates yet</p>
              <p className="mt-2 leading-relaxed text-slate-600">
                The Templates page lists approved library resources only. New suggestions
                stay in a separate review list until staff publishes them—they do not
                show as cards automatically.
              </p>
            </div>
          </aside>
        </div>

        <PendingSubmissionsSection userId={gate.userId} />
      </div>
    </StudentPortalShell>
  );
}
