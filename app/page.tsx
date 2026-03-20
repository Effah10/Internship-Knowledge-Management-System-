import Link from "next/link";
import { getAnnouncements, getKnowledgeArticles, getTemplates } from "@/lib/services/content";

const actions = [
  {
    title: "Knowledge Base",
    description: "Search official guidance for procedures, CVs, and reports.",
    href: "/knowledge-base",
  },
  {
    title: "Templates and Guides",
    description: "Use reusable letters, report guides, and support resources.",
    href: "/templates",
  },
  {
    title: "Company Directory",
    description: "Browse companies, locations, industries, and placement notes.",
    href: "/companies",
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
            {actions.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group hover-pop rounded-[1.85rem] border border-brand-green/10 bg-white p-6 shadow-card hover:border-brand-gold/40 hover:shadow-[0_22px_40px_rgba(16,69,40,0.10)]"
              >
                <div className="mb-5 h-28 rounded-[1.35rem] border border-brand-green/10 bg-gradient-to-br from-brand-mist via-white to-brand-mist transition duration-300 group-hover:scale-[1.02] group-hover:from-[#f7f1df] group-hover:to-brand-mist" />
                <h2 className="text-2xl font-semibold text-brand-ink transition group-hover:text-brand-green">
                  {item.title}
                </h2>
                <p className="mt-4 text-sm leading-7 text-slate-600">
                  {item.description}
                </p>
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
