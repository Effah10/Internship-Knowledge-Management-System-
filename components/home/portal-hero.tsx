"use client";

import { useCallback, useEffect, useState } from "react";

const SLIDES = [
  {
    id: "01",
    title: "CENTRALIZED INTERNSHIP KNOWLEDGE",
    subtitle:
      "One trusted platform for official guidance, templates, and placement resources across academic years.",
  },
  {
    id: "02",
    title: "LET'S GO 99% PAPERLESS",
    subtitle:
      "Promote digital solutions to improve efficiency, less paper, faster access for students and staff.",
  },
  {
    id: "03",
    title: "DIGITAL SPACE FOR LEARNING",
    subtitle:
      "Unleash your potential with structured knowledge, notices, and reusable experiences from peers.",
  },
  {
    id: "04",
    title: "SEAMLESS ACCESS",
    subtitle:
      "Browse the knowledge base, companies, and announcements anytime, responsive support workflows.",
  },
] as const;

export function PortalHero() {
  const [active, setActive] = useState(0);

  const next = useCallback(() => {
    setActive((i) => (i + 1) % SLIDES.length);
  }, []);

  useEffect(() => {
    const id = window.setInterval(next, 6500);
    return () => window.clearInterval(id);
  }, [next]);

  return (
    <div className="relative flex min-h-[min(92vh,720px)] flex-col overflow-hidden lg:min-h-[560px] lg:flex-row">
      {/* Green panel with curved right edge (desktop) */}
      <div className="relative flex flex-[1.05] flex-col justify-center overflow-hidden bg-portal-green px-6 py-14 sm:px-10 lg:py-16 lg:pl-10 lg:pr-16 xl:pl-14">
        {/* Watermark */}
        <div
          className="pointer-events-none absolute inset-0 flex select-none items-center justify-center overflow-hidden"
          aria-hidden
        >
          <span className="portal-watermark translate-x-[-8%] text-[clamp(6rem,28vw,14rem)] font-extrabold leading-none text-white/[0.07]">
            UMaT
          </span>
        </div>

        {/* Soft gradient orbs */}
        <div className="pointer-events-none absolute -left-20 top-1/4 h-64 w-64 rounded-full bg-white/[0.06] blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-0 h-48 w-48 rounded-full bg-portal-green-light/20 blur-3xl" />

        {/* Curved separator — SVG */}
        <svg
          className="pointer-events-none absolute bottom-0 right-0 top-0 z-[1] hidden h-full w-[clamp(2.5rem,5vw,4rem)] translate-x-[99%] lg:block"
          viewBox="0 0 40 200"
          preserveAspectRatio="none"
          aria-hidden
        >
          <path
            d="M0,0 C28,35 28,165 0,200 L40,200 L40,0 Z"
            className="fill-portal-green"
          />
        </svg>

        <div className="relative z-10 max-w-xl lg:max-w-lg">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-white/70">
            UMaT Training Unit
          </p>

          <div className="relative mt-6 min-h-[200px] sm:min-h-[220px]">
            {SLIDES.map((slide, index) => (
              <div
                key={slide.id}
                className={`absolute inset-0 transition-all duration-700 ease-out ${
                  index === active
                    ? "translate-x-0 opacity-100"
                    : index < active
                      ? "-translate-x-8 opacity-0"
                      : "translate-x-8 opacity-0"
                }`}
                aria-hidden={index !== active}
              >
                <h1 className="font-extrabold uppercase leading-[1.05] tracking-tight text-white [text-wrap:balance] text-[clamp(1.65rem,4.2vw,2.75rem)]">
                  {slide.title}
                </h1>
                <p className="mt-5 max-w-md text-base font-medium leading-relaxed text-white/85 sm:text-lg">
                  {slide.subtitle}
                </p>
              </div>
            ))}
          </div>

          {/* Carousel index — portal style */}
          <div className="mt-10 flex items-end gap-5 border-t border-white/10 pt-8">
            {SLIDES.map((slide, index) => {
              const isActive = index === active;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActive(index)}
                  className={`font-semibold tabular-nums transition-all duration-300 ${
                    isActive
                      ? "scale-110 text-xl text-white underline decoration-2 decoration-white underline-offset-8"
                      : "text-sm text-white/45 hover:text-white/80"
                  }`}
                  aria-label={`Slide ${slide.id}`}
                  aria-current={isActive ? "true" : undefined}
                >
                  {slide.id}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* White panel + illustration */}
      <div className="relative flex flex-1 flex-col items-center justify-center bg-white px-6 py-12 sm:px-10 lg:py-16">
        <PortalHeroVisual />
      </div>
    </div>
  );
}

function PortalHeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-md">
      {/* Large circle motif */}
      <div className="portal-float-slow absolute -right-4 top-1/2 h-[min(100%,420px)] w-[min(100%,420px)] -translate-y-1/2 rounded-full border border-portal-green/10 bg-gradient-to-br from-portal-green/[0.04] to-transparent" />
      <div className="portal-float-reverse relative z-10 flex items-center justify-center py-6">
        <div className="relative w-[min(100%,320px)] rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_24px_64px_rgba(0,77,38,0.12)]">
          <div className="mb-4 flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-portal-green text-white shadow-md">
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-portal-green">
                Knowledge base
              </p>
              <p className="text-sm font-bold text-slate-800">Internship IKMS</p>
            </div>
          </div>
          <div className="space-y-2 rounded-xl bg-slate-50 p-4">
            <div className="h-2 w-3/4 rounded-full bg-portal-green/25" />
            <div className="h-2 w-full rounded-full bg-slate-200/80" />
            <div className="h-2 w-5/6 rounded-full bg-slate-200/80" />
            <div className="mt-4 flex gap-2">
              <span className="h-2 w-2 rounded-full bg-portal-green" />
              <span className="h-2 w-2 rounded-full bg-portal-green/50" />
              <span className="h-2 w-2 rounded-full bg-portal-green/30" />
            </div>
            <div className="mt-3 rounded-lg bg-portal-green py-2.5 text-center text-xs font-bold uppercase tracking-wide text-white">
              Explore resources
            </div>
          </div>
        </div>
        {/* Floating accent icons */}
        <div className="portal-orbit absolute -left-2 top-8 flex h-12 w-12 items-center justify-center rounded-full border border-portal-green/20 bg-white shadow-lg">
          <svg
            className="h-6 w-6 text-portal-green"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
              d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
            />
          </svg>
        </div>
        <div className="portal-orbit-delayed absolute -right-1 bottom-12 flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white/95 shadow-md">
          <svg
            className="h-5 w-5 text-slate-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
