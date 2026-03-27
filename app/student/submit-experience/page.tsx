import { redirect } from "next/navigation";
import { PortalPageHero } from "@/components/layout/portal-page-hero";
import { SubmitExperienceForm } from "@/app/student/submit-experience/submit-experience-form";
import { getCurrentProfile, getCurrentUser } from "@/services/auth-server";

export const dynamic = "force-dynamic";

export default async function SubmitExperiencePage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?authError=no_user");
  }

  const profile = await getCurrentProfile({ userId: user.id });
  if (!profile) {
    redirect("/login?authError=profile_missing");
  }

  if (profile.role !== "student") {
    return (
      <div className="space-y-0">
        <PortalPageHero
          eyebrow="Student Portal"
          title="Submit Experience"
          description="Experience submission is reserved for student accounts on the public portal."
          watermark="SE"
        />

        <div className="bg-[#f8fafc] pb-16 pt-8 sm:pb-20">
          <div className="page-shell">
            <div className="mx-auto max-w-3xl rounded-3xl border border-slate-200/90 bg-white p-8 text-center shadow-[0_16px_48px_rgba(0,77,38,0.08)]">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-green">
                Admin session
              </p>
              <h2 className="mt-3 text-2xl font-extrabold text-slate-900">
                Student submissions are not available for admin accounts
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">
                Continue in the admin portal to manage experiences, or return to
                the public experience library.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <a
                  href="/admin"
                  className="inline-flex items-center justify-center rounded-full bg-portal-green px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-portal-green-dark"
                >
                  Go to Admin Portal
                </a>
                <a
                  href="/experiences"
                  className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-portal-green/30 hover:text-portal-green"
                >
                  Back to Experiences
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const defaultStudentName =
    profile.fullName?.trim() || user.user_metadata?.full_name?.toString().trim() || "";

  return (
    <div className="space-y-0">
      <PortalPageHero
        eyebrow="Student Portal"
        title="Submit Your Internship Experience"
        description="Share the lessons you learnt, the challenges you faced, and advice that can help future students prepare better."
        watermark="SE"
      />

      <div className="relative overflow-hidden bg-[#f8fafc] pb-16 pt-8 sm:pb-20">
        <div
          className="pointer-events-none absolute inset-0 opacity-70"
          aria-hidden
        >
          <div className="absolute left-0 top-10 h-56 w-56 rounded-full bg-white blur-3xl" />
          <div className="absolute right-0 top-1/3 h-72 w-72 rounded-full bg-portal-green-light/10 blur-3xl" />
        </div>
        <div className="page-shell relative">
          <div className="mx-auto max-w-6xl">
            <SubmitExperienceForm defaultStudentName={defaultStudentName} />
          </div>
        </div>
      </div>
    </div>
  );
}
