import Link from "next/link";
import { HomeApplications } from "@/components/home/home-applications";
import { HomeScrollTop } from "@/components/home/home-scroll-top";
import { PortalHero } from "@/components/home/portal-hero";
import { getAnnouncements, getKnowledgeArticles, getTemplates } from "@/lib/services/content";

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
  const [announcements, knowledgeArticles, templates] = await Promise.all([
    getAnnouncements(),
    getKnowledgeArticles(),
    getTemplates(),
  ]);

  return (
    <div className="space-y-0">
      {/* Full-bleed portal hero */}
      <div className="relative left-1/2 right-1/2 -mx-[50vw] w-screen -mt-8 overflow-hidden bg-white sm:-mt-10">
        <PortalHero />

        <div className="border-t border-white/10 bg-portal-green-dark">
          <div className="page-shell flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-medium text-white/80">
              <span className="font-semibold text-white">IKMS</span> — internship
              knowledge for every student.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/knowledge-base"
                className="inline-flex items-center justify-center rounded-full bg-white px-5 py-2.5 text-sm font-bold uppercase tracking-wide text-portal-green shadow-md transition hover:bg-white/90"
              >
                Explore hub
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-full border-2 border-white/35 bg-transparent px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Login
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Live stats strip */}
      <section className="border-b border-slate-200/80 bg-slate-50 py-10">
        <div className="page-shell">
          <div className="grid gap-6 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 text-center shadow-sm transition hover:shadow-md">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-portal-green">
                Articles
              </p>
              <p className="mt-2 text-4xl font-extrabold text-slate-900 tabular-nums">
                {knowledgeArticles.length}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 text-center shadow-sm transition hover:shadow-md">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-portal-green">
                Templates
              </p>
              <p className="mt-2 text-4xl font-extrabold text-slate-900 tabular-nums">
                {templates.length}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 text-center shadow-sm transition hover:shadow-md">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-portal-green">
                Always on
              </p>
              <p className="mt-2 text-4xl font-extrabold text-slate-900">24/7</p>
            </div>
          </div>
        </div>
      </section>

      {/* Internal “portal” cards */}
      <section className="bg-slate-50 py-16 sm:py-20">
        <div className="page-shell">
          <h2 className="text-center text-2xl font-extrabold uppercase tracking-[0.12em] text-slate-900 sm:text-3xl">
            Explore the system
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-slate-600">
            Core sections of the Internship Knowledge Management System—styled to
            match UMaT&apos;s digital portal experience.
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
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-portal-green">
            Latest announcement
          </p>
          <h2 className="mt-3 text-xl font-extrabold text-slate-900 sm:text-2xl">
            {announcements[0]?.title ?? "No announcements yet"}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            {announcements[0]?.summary ??
              "Check back soon for updates from the Training Unit."}
          </p>
          <Link
            href="/announcements"
            className="mt-6 inline-flex rounded-full bg-portal-green px-6 py-3 text-sm font-bold uppercase tracking-wide text-white shadow-md transition hover:bg-portal-green-dark"
          >
            View notices
          </Link>
        </div>
      </section>

      <HomeScrollTop />
    </div>
  );
}
