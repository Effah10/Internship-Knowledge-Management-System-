import Link from "next/link";
import { getAnnouncements, getKnowledgeArticles, getTemplates } from "@/lib/services/content";

const actions = [
  {
    title: "Knowledge Base",
    description: "Search official guidance for procedures, CVs, and reports.",
    href: "/knowledge-base",
    tag: "Find answers fast",
    stat: "24/7 Access",
    accent: "from-[#0f5b34] via-[#176a3f] to-[#2d8558]",
    glow: "bg-[#d8a12d]/20",
  },
  {
    title: "Templates and Guides",
    description: "Use reusable letters, report guides, and support resources.",
    href: "/templates",
    tag: "Ready-to-use resources",
    stat: "Instant formats",
    accent: "from-[#d8a12d] via-[#d9ae4d] to-[#ecd39a]",
    glow: "bg-[#165c36]/15",
  },
  {
    title: "Company Directory",
    description: "Browse companies, locations, industries, and placement notes.",
    href: "/companies",
    tag: "Explore placements",
    stat: "Verified listings",
    accent: "from-[#173f2d] via-[#245b45] to-[#4f8b70]",
    glow: "bg-[#d8a12d]/18",
  },
];

export default async function HomePage() {
  const [announcements, knowledgeArticles, templates] = await Promise.all([
    getAnnouncements(),
    getKnowledgeArticles(),
    getTemplates(),
  ]);

  return (
    <div className="space-y-8 sm:space-y-10">
      <section className="relative left-1/2 right-1/2 -mx-[50vw] -mt-8 w-screen overflow-hidden sm:-mt-10">
        <div className="hero-backdrop absolute inset-0 [clip-path:polygon(0_0,100%_0,100%_72%,0_100%)]" />
        <div className="dot-grid absolute inset-0 opacity-60 [clip-path:polygon(0_0,100%_0,100%_72%,0_100%)]" />
        <div className="drift-glow pointer-events-none absolute right-[8%] top-10 h-56 w-56 rounded-full bg-brand-gold/10 blur-3xl" />
        <div className="absolute inset-0 -z-10 bg-brand-surface" />

        <div className="page-shell relative z-10 px-4 pb-8 pt-12 sm:px-6 lg:px-8 lg:pb-10 lg:pt-14">
          <div className="rounded-[2.4rem] bg-transparent px-2 py-6 lg:px-4">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-center">
              <div className="max-w-2xl pb-8 lg:pb-16">
                <p className="text-sm font-semibold uppercase tracking-[0.26em] text-brand-gold">
                  UMaT Internship Knowledge Portal
                </p>
                <h1 className="mt-5 text-4xl font-semibold leading-tight text-white sm:text-[4.2rem] sm:leading-[0.98] lg:text-[4rem] lg:leading-[0.98] xl:text-[4.45rem]">
                  Empowering internship support through shared knowledge.
                </h1>
                <p className="mt-5 max-w-xl text-base leading-8 text-white/80">
                  Capture guidance, store resources, share updates, and help
                  students reuse trusted internship knowledge from one central
                  university platform.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Link
                    href="/knowledge-base"
                    className="hover-pop inline-flex items-center justify-center rounded-full bg-brand-gold px-6 py-3 text-sm font-semibold text-brand-greenDeep shadow-[0_14px_30px_rgba(216,161,45,0.18)] hover:bg-[#c79022]"
                  >
                    Explore Opportunities
                  </Link>
                  <Link
                    href="/login"
                    className="hover-pop inline-flex items-center justify-center rounded-full border border-white/20 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm hover:bg-white/15"
                  >
                    Login
                  </Link>
                </div>
              </div>

              <div className="hidden lg:block">
                <div className="float-slow hover-pop rounded-[2rem] border border-white/10 bg-white/10 p-4 shadow-[0_28px_60px_rgba(6,35,19,0.28)] backdrop-blur-md">
                  <div className="rounded-[1.6rem] bg-brand-surface p-5">
                    <div className="rounded-[1.35rem] border border-brand-green/10 bg-brand-mist p-5 transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_36px_rgba(17,71,40,0.10)]">
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
                        Live Knowledge
                      </p>
                      <h2 className="mt-3 text-2xl font-semibold text-brand-ink">
                        UMaT Training Unit
                      </h2>
                      <p className="mt-3 text-sm leading-7 text-slate-600">
                        Official guidance, notices, templates, and company
                        information structured for easy reuse.
                      </p>
                    </div>

                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div className="hover-pop rounded-[1.25rem] border border-brand-green/10 bg-white p-4 shadow-sm">
                        <p className="text-xs uppercase tracking-[0.2em] text-brand-gold">
                          Articles
                        </p>
                        <p className="mt-2 text-3xl font-semibold text-brand-green">
                          {knowledgeArticles.length}
                        </p>
                      </div>
                      <div className="hover-pop rounded-[1.25rem] border border-brand-green/10 bg-white p-4 shadow-sm">
                        <p className="text-xs uppercase tracking-[0.2em] text-brand-gold">
                          Templates
                        </p>
                        <p className="mt-2 text-3xl font-semibold text-brand-green">
                          {templates.length}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="relative mt-10 grid gap-5 md:grid-cols-3 lg:mt-14">
            {actions.map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                className="system-card group hover-pop relative overflow-hidden rounded-[2rem] border border-white/60 p-6 sm:p-7 hover:border-brand-gold/40 hover:shadow-[0_30px_60px_rgba(10,48,26,0.14)]"
              >
                <div className="absolute inset-x-10 top-0 h-24 rounded-b-full bg-white/40 blur-2xl transition duration-300 group-hover:opacity-80" />
                <div className="relative flex h-full flex-col">
                  <div
                    className={`system-card-media relative mb-6 overflow-hidden rounded-[1.7rem] bg-gradient-to-br ${item.accent} p-6 text-white`}
                  >
                    <div className={`absolute -right-5 top-5 h-24 w-24 rounded-full ${item.glow} blur-2xl`} />
                    <div className="absolute right-6 top-6 rounded-full border border-white/35 bg-white/16 px-3 py-1 text-[11px] font-semibold tracking-[0.18em] text-white uppercase shadow-[0_8px_20px_rgba(8,28,18,0.12)] backdrop-blur-sm">
                      0{index + 1}
                    </div>
                    <div className="relative flex min-h-[180px] flex-col justify-between">
                      <div className="inline-flex w-fit items-center rounded-full border border-white/40 bg-white/18 px-3 py-1 text-xs font-semibold text-white shadow-[0_8px_22px_rgba(8,28,18,0.12)] backdrop-blur-sm">
                        {item.tag}
                      </div>

                      <div className="flex items-end justify-between gap-4">
                        <div className="space-y-3">
                          <div className="flex h-16 w-16 items-center justify-center rounded-[1.4rem] border border-white/55 bg-white/96 text-2xl shadow-[0_18px_28px_rgba(6,35,19,0.16)]">
                            <div className="h-7 w-7 rounded-[0.85rem] border-[3px] border-brand-green shadow-[inset_0_0_0_1px_rgba(22,92,54,0.08)]" />
                          </div>
                          <div className="text-sm font-semibold text-white drop-shadow-[0_2px_10px_rgba(8,28,18,0.22)]">
                            {item.stat}
                          </div>
                        </div>

                        <div className="h-20 w-20 rounded-full border border-white/35 bg-white/12 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] backdrop-blur-sm" />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col rounded-[1.4rem] bg-white/72 px-1 pb-1 pt-1">
                    <div className="flex h-full flex-col rounded-[1.2rem] border border-[#efe7da] bg-white/78 p-5 backdrop-blur-sm">
                      <h2 className="max-w-[12ch] text-[1.85rem] font-semibold leading-tight text-brand-ink transition group-hover:text-brand-green sm:text-[2rem]">
                        {item.title}
                      </h2>
                      <p className="mt-4 text-[1.02rem] leading-8 text-slate-600">
                        {item.description}
                      </p>

                      <div className="mt-6 flex items-center justify-between border-t border-brand-green/10 pt-4 text-sm font-semibold text-brand-green">
                        <span>Open section</span>
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand-green text-xl text-white transition duration-300 group-hover:translate-x-1">
                          →
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="content-shell grid gap-6 lg:grid-cols-2">
        <div className="rounded-[2rem] border border-brand-green/10 bg-white p-7 shadow-card">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand-gold">
            Purpose
          </p>
          <h2 className="mt-3 text-3xl font-semibold text-brand-ink">
            A platform for capture, storage, sharing, and reuse
          </h2>
          <p className="mt-4 text-base leading-8 text-slate-600">
            The system helps students access trusted internship guidance while
            helping the Training Unit store official knowledge instead of
            repeating the same support every year.
          </p>
        </div>

        <div className="rounded-[2rem] border border-brand-green/10 bg-brand-mist p-7 shadow-card">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand-gold">
            Latest Announcement
          </p>
          <h2 className="mt-3 text-2xl font-semibold text-brand-ink">
            {announcements[0]?.title}
          </h2>
          <p className="mt-4 text-sm leading-7 text-slate-600">
            {announcements[0]?.summary}
          </p>
          <Link
            href="/announcements"
            className="mt-6 inline-flex rounded-full bg-brand-green px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-greenDeep"
          >
            View Notices
          </Link>
        </div>
      </section>
    </div>
  );
}
