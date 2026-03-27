import Link from "next/link";
import { HomeApplications } from "@/components/home/home-applications";
import { HomeScrollTop } from "@/components/home/home-scroll-top";
import { PortalHero } from "@/components/home/portal-hero";
import { getAnnouncements } from "@/lib/services/content";

export const dynamic = "force-dynamic";

const exploreCards = [
  {
    step: "01",
    title: "Knowledge Base",
    description:
      "Search official guidance for procedures, CVs, reports, and internship FAQs.",
    href: "/knowledge-base",
    bg: "bg-[#e8e8ea]",
    accentBody: false,
  },
  {
    step: "02",
    title: "Templates & guides",
    description:
      "Reusable letters, report structures, and support documents—ready to download.",
    href: "/templates",
    bg: "bg-[#efeff1]",
    accentBody: false,
  },
  {
    step: "03",
    title: "Company directory",
    description:
      "Browse industries, locations, and placement notes from the Training Unit.",
    href: "/companies",
    bg: "bg-[#e4e4e7]",
    accentBody: true,
  },
] as const;

export default async function HomePage() {
  const announcements = await getAnnouncements();
  const featuredAnnouncement =
    announcements.find((item) => {
      const title = item.title.toLowerCase();
      const summary = item.summary.toLowerCase();
      return !title.includes("test") && !summary.includes("test");
    }) ?? announcements[0];

  return (
    <div className="space-y-0">
      {/* Full-bleed portal hero */}
      <div className="relative left-1/2 right-1/2 -mx-[50vw] w-screen -mt-8 overflow-hidden bg-white sm:-mt-10">
        <PortalHero />

        <div className="border-t border-white/10 bg-gradient-to-r from-[#014b2a] via-portal-green to-[#01683b]">
          <div className="page-shell py-6 sm:py-7">
            <div className="rounded-2xl border border-white/20 bg-white/[0.06] p-5 shadow-[0_16px_38px_rgba(0,0,0,0.18)] backdrop-blur-sm sm:p-6">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="max-w-2xl">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-100/90">
                    Internship KMS
                  </p>
                  <h2 className="mt-2 text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                    One portal for trusted internship support
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-emerald-50/90">
                    Access verified guidance, reusable templates, and official notices in a
                    single professional workspace for UMaT students.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-emerald-50">
                      Trusted content
                    </span>
                    <span className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-emerald-50">
                      Training Unit managed
                    </span>
                  </div>
                </div>
                <div className="flex shrink-0 flex-wrap gap-3">
                  <Link
                    href="/knowledge-base"
                    className="inline-flex items-center justify-center rounded-full bg-white px-5 py-2.5 text-sm font-bold uppercase tracking-wide text-portal-green shadow-md transition hover:bg-[#f3fff8]"
                  >
                    Explore hub
                  </Link>
                  <Link
                    href="/login"
                    className="inline-flex items-center justify-center rounded-full border border-white/35 bg-transparent px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
                  >
                    Login
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Internal “portal” cards */}
      <section className="bg-slate-50 py-16 sm:py-20">
        <div className="page-shell">
          <h2 className="text-center text-2xl font-extrabold uppercase tracking-[0.12em] text-slate-900 sm:text-3xl">
            Explore the system
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-slate-600">
            Explore the main sections of the Internship Knowledge Management
            System in one unified digital workspace.
          </p>

          <div className="mt-12 grid gap-8 md:grid-cols-3 md:gap-6">
            {exploreCards.map((card) => (
              <Link
                key={card.href}
                href={card.href}
                className={`group relative overflow-hidden rounded-tl-[3rem] rounded-br-[3rem] ${card.bg} p-8 pb-10 shadow-[0_16px_40px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.04] transition duration-300 hover:-translate-y-1 hover:ring-portal-green/25 hover:shadow-[0_24px_56px_rgba(0,77,38,0.1)]`}
              >
                <span className="absolute left-6 top-6 flex h-11 w-11 items-center justify-center rounded-full bg-white text-sm font-bold text-slate-800 shadow-md ring-1 ring-black/5">
                  {card.step}
                </span>
                <div className="mt-14">
                  <h3 className="text-lg font-extrabold uppercase tracking-tight text-slate-900">
                    {card.title}
                  </h3>
                  <p
                    className={`mt-4 text-sm leading-relaxed ${card.accentBody ? "font-medium text-portal-green" : "text-slate-700"}`}
                  >
                    {card.description}
                  </p>
                  <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-portal-green">
                    Open section
                    <span className="transition-transform group-hover:translate-x-1">→</span>
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <HomeApplications />

      <section className="page-shell grid gap-6 bg-white pb-8 pt-4 lg:grid-cols-2">
        <div className="rounded-tl-[2rem] rounded-br-[2rem] border border-portal-green/15 bg-gradient-to-br from-white to-[#f5faf7] p-8 shadow-[0_20px_50px_rgba(0,77,38,0.06)] sm:p-9">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-portal-green">
            Purpose
          </p>
          <h2 className="mt-3 text-xl font-extrabold text-slate-900 sm:text-2xl">
            Capture, store, share, and reuse
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            The system helps students access trusted internship guidance while
            helping the Training Unit store official knowledge instead of
            repeating the same support every year.
          </p>
        </div>

        <div className="rounded-tl-[2rem] rounded-br-[2rem] border border-portal-green/20 bg-gradient-to-br from-[#f8fffb] to-[#eef6f1] p-8 shadow-[0_20px_50px_rgba(0,77,38,0.08)] sm:p-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-portal-green">
              Latest announcement
            </p>
            {featuredAnnouncement?.important ? (
              <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-amber-900">
                Important
              </span>
            ) : null}
          </div>
          <h2 className="mt-3 text-xl font-extrabold text-slate-900 sm:text-2xl">
            {featuredAnnouncement?.title ?? "No announcements yet"}
          </h2>
          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
            {featuredAnnouncement
              ? new Date(featuredAnnouncement.publishedAt).toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })
              : "Training Unit update"}
          </p>
          <p className="mt-4 line-clamp-4 text-sm leading-relaxed text-slate-700">
            {featuredAnnouncement?.summary ??
              "Check back soon for updates from the Training Unit."}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/announcements"
              className="inline-flex rounded-full bg-portal-green px-6 py-3 text-sm font-bold uppercase tracking-wide text-white shadow-md transition hover:bg-portal-green-dark"
            >
              View notices
            </Link>
            {featuredAnnouncement ? (
              <span className="text-xs font-medium text-slate-500">
                Showing recent updates from the announcements board.
              </span>
            ) : null}
          </div>
        </div>
      </section>

      <HomeScrollTop />
    </div>
  );
}
