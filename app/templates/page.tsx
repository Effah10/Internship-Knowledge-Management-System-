import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import type { ResourceTemplate } from "@/lib/types/entities";
import { getAllTemplates } from "@/services/templates.service";

const resourceCategories = [
  "CV Template",
  "Cover Letter Template",
  "Internship Report Guide",
  "Request Letter Sample",
  "Logbook Guide",
];

export default async function TemplatesPage() {
  let templates: ResourceTemplate[] = [];

  try {
    templates = await getAllTemplates({ throwOnError: true });
  } catch (error) {
    console.error("[templates.page] Failed to load templates:", error);
  }

  return (
    <div className="content-shell">
      <PageHeader
        eyebrow="Templates & Resources"
        title="Reusable templates and guides that support every stage of internship preparation."
        description="Browse core student resources, open mock guides, and download template files for applications, reporting, and official requests."
      />

      <section className="grid gap-6 xl:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="card-surface border-brand-green/10 p-6 sm:p-7">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-brand-gold">
            Resource Categories
          </p>
          <h2 className="mt-3 text-2xl font-semibold text-brand-ink">
            Core student tools
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            These resources are designed to reduce repeated support requests and
            give students a reliable starting point for internship preparation.
          </p>

          <div className="mt-6 space-y-3">
            {resourceCategories.map((category) => (
              <div
                key={category}
                className="rounded-[1.2rem] border border-brand-green/10 bg-white px-4 py-3"
              >
                <p className="text-sm font-semibold text-brand-green">
                  {category}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-[1.5rem] border border-brand-green/10 bg-brand-mist p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-gold">
              Resource Count
            </p>
            <p className="mt-3 text-3xl font-semibold text-brand-green">
              {templates.length}
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Mock downloadable and viewable resources currently available.
            </p>
          </div>
        </aside>

        <section className="space-y-5">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-brand-gold">
              Available Resources
            </p>
            <h2 className="mt-2 text-3xl font-semibold text-brand-ink">
              Templates and guides
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {templates.map((template) => (
              <article
                key={template.id}
                className="group rounded-[1.85rem] border border-brand-green/10 bg-white p-6 shadow-card transition hover:-translate-y-1 hover:border-brand-gold/40 hover:shadow-[0_22px_40px_rgba(16,69,40,0.10)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="rounded-full bg-brand-mist px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-brand-green">
                    {template.category}
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                    {template.type}
                  </span>
                </div>

                <h3 className="mt-5 text-2xl font-semibold text-brand-ink transition group-hover:text-brand-green">
                  {template.title}
                </h3>
                <p className="mt-4 text-sm leading-7 text-slate-600">
                  {template.description}
                </p>

                <div className="mt-6 flex items-center justify-between gap-3">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                    Mock resource
                  </p>
                  <Link
                    href={template.href}
                    className={`inline-flex rounded-full px-4 py-2 text-sm font-semibold transition ${
                      template.actionLabel === "Download"
                        ? "bg-brand-green text-white hover:bg-brand-greenDeep"
                        : "border border-brand-green/15 bg-brand-mist text-brand-green hover:border-brand-gold/40 hover:text-brand-greenDeep"
                    }`}
                  >
                    {template.actionLabel}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      </section>
    </div>
  );
}
