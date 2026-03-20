import Link from "next/link";

type QuickLinkCardProps = {
  title: string;
  description: string;
  href: string;
};

export function QuickLinkCard({ title, description, href }: QuickLinkCardProps) {
  return (
    <Link
      href={href}
      className="card-surface panel-tint block p-6 transition hover:-translate-y-1 hover:border-brand-gold"
    >
      <div className="mb-4 inline-flex rounded-full bg-brand-gold/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-brand-green">
        Knowledge Access
      </div>
      <h3 className="text-lg font-semibold text-brand-ink">{title}</h3>
      <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
    </Link>
  );
}
