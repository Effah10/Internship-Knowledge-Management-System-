type PageHeaderProps = {
  eyebrow?: string;
  title: string;
  description: string;
};

export function PageHeader({ eyebrow, title, description }: PageHeaderProps) {
  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-white/10 shadow-card">
      <div className="hero-backdrop absolute inset-0" />
      <div className="dot-grid absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute right-[-4rem] top-[-3rem] h-40 w-40 rounded-full bg-brand-gold/10 blur-3xl" />

      <div className="relative px-6 py-10 sm:px-10 sm:py-12">
        {eyebrow ? (
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.3em] text-brand-gold">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="max-w-4xl text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
          {title}
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-7 text-white/78 sm:text-lg">
          {description}
        </p>
      </div>
    </section>
  );
}
