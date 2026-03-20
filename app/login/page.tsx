import { PageHeader } from "@/components/layout/page-header";
import { SectionCard } from "@/components/ui/section-card";

export default function LoginPage() {
  return (
    <div className="content-shell">
      <PageHeader
        eyebrow="Authentication"
        title="Login placeholder for student and admin access."
        description="This page is prepared for future Supabase Auth integration and role-based routing."
      />

      <div className="mx-auto max-w-xl">
        <SectionCard
          title="Sign In"
          description="Prototype authentication form layout."
        >
          <form className="space-y-4">
            <div className="rounded-2xl border border-brand-green/15 bg-brand-mist px-4 py-3 text-sm text-slate-500">
              University email address
            </div>
            <div className="rounded-2xl border border-brand-green/15 bg-brand-mist px-4 py-3 text-sm text-slate-500">
              Password
            </div>
            <button
              type="button"
              className="rounded-full bg-brand-gold px-5 py-3 text-sm font-semibold text-brand-greenDeep transition hover:bg-[#c79022]"
            >
              Continue
            </button>
          </form>
        </SectionCard>
      </div>
    </div>
  );
}
