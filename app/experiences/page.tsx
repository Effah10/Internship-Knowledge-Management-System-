import { PageHeader } from "@/components/layout/page-header";
import type { Experience } from "@/lib/types/entities";
import { getAllExperiences } from "@/services/experiences.service";

export default async function ExperiencesPage() {
  let experiences: Experience[] = [];

  try {
    experiences = await getAllExperiences({ throwOnError: true });
  } catch (error) {
    console.error("[experiences.page] Failed to load experiences:", error);
  }

  return (
    <div className="content-shell">
      <PageHeader
        eyebrow="Past Student Experiences"
        title="Reusable student internship knowledge from previous cohorts."
        description="This section preserves what earlier students learnt in the field so new students can prepare better, avoid common mistakes, and make stronger placement decisions."
      />

      <section className="grid gap-6 xl:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="card-surface border-brand-green/10 p-6 sm:p-7">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-brand-gold">
            Knowledge Reuse
          </p>
          <h2 className="mt-3 text-2xl font-semibold text-brand-ink">
            Experience passed forward
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Each record captures practical workplace lessons, real challenges,
            and advice that can help future students start with better context.
          </p>

          <div className="mt-6 rounded-[1.5rem] border border-brand-green/10 bg-brand-mist p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-gold">
              Shared Records
            </p>
            <p className="mt-3 text-3xl font-semibold text-brand-green">
              {experiences.length}
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Past student experiences available for knowledge reuse.
            </p>
          </div>

          <div className="mt-6 space-y-3">
            {[
              "Internship company and role",
              "Lessons learnt in the field",
              "Challenges faced during placement",
              "Advice for future students",
            ].map((item) => (
              <div
                key={item}
                className="rounded-[1.2rem] border border-brand-green/10 bg-white px-4 py-3 text-sm font-semibold text-brand-green"
              >
                {item}
              </div>
            ))}
          </div>
        </aside>

        <section className="space-y-5">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-brand-gold">
              Experience Library
            </p>
            <h2 className="mt-2 text-3xl font-semibold text-brand-ink">
              What previous students want new students to know
            </h2>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            {experiences.map((experience) => (
              <article
                key={experience.id}
                className="rounded-[1.85rem] border border-brand-green/10 bg-white p-6 shadow-card transition hover:-translate-y-1 hover:border-brand-gold/40 hover:shadow-[0_22px_40px_rgba(16,69,40,0.10)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
                      {experience.company}
                    </p>
                    <h3 className="mt-2 text-2xl font-semibold text-brand-ink">
                      {experience.role}
                    </h3>
                    <p className="mt-2 text-sm font-medium text-slate-500">
                      Shared by {experience.studentName}
                    </p>
                  </div>
                  <div className="rounded-full bg-brand-mist px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-brand-green">
                    Reuse
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  <div className="rounded-[1.35rem] border border-brand-green/10 bg-brand-surface p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                      Lessons Learnt
                    </p>
                    <p className="mt-3 text-sm leading-7 text-slate-600">
                      {experience.lessonsLearnt}
                    </p>
                  </div>

                  <div className="rounded-[1.35rem] border border-brand-green/10 bg-white p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                      Challenges Faced
                    </p>
                    <p className="mt-3 text-sm leading-7 text-slate-600">
                      {experience.challengesFaced}
                    </p>
                  </div>

                  <div className="rounded-[1.35rem] border border-brand-gold/15 bg-[#fbf6e7] p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
                      Advice for Future Students
                    </p>
                    <p className="mt-3 text-sm leading-7 text-brand-ink">
                      {experience.advice}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </section>
    </div>
  );
}
