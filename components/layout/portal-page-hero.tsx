export type PortalPageHeroProps = {
  eyebrow: string;
  title: string;
  description: string;
  /** Decorative letters (e.g. KB, CO) */
  watermark: string;
};

export function PortalPageHero({
  eyebrow,
  title,
  description,
  watermark,
}: PortalPageHeroProps) {
  return (
    <div className="relative left-1/2 right-1/2 -mx-[50vw] w-screen -mt-8 overflow-hidden bg-portal-green sm:-mt-10">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        aria-hidden
      >
        <div className="absolute -left-24 top-1/2 h-96 w-96 -translate-y-1/2 rounded-full bg-white blur-3xl" />
        <div className="absolute -right-16 bottom-0 h-64 w-64 rounded-full bg-portal-green-light/40 blur-3xl" />
      </div>
      <div
        className="pointer-events-none absolute inset-0 flex select-none items-center justify-end overflow-hidden pr-[8%] opacity-[0.06]"
        aria-hidden
      >
        <span className="text-[clamp(4rem,18vw,12rem)] font-extrabold leading-none text-white">
          {watermark}
        </span>
      </div>

      <div className="page-shell relative z-10 px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.28em] text-white/75">
          {eyebrow}
        </p>
        <h1 className="mt-4 max-w-4xl text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]">
          {title}
        </h1>
        <p className="mt-5 max-w-3xl text-base leading-relaxed text-white/85 sm:text-lg">
          {description}
        </p>
      </div>
    </div>
  );
}
