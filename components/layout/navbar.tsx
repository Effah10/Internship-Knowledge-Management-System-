"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthSession } from "@/lib/hooks/use-auth-session";

const links = [
  { href: "/", label: "Home" },
  { href: "/knowledge-base", label: "Knowledge Hub" },
  { href: "/companies", label: "Companies" },
  { href: "/templates", label: "Templates" },
  { href: "/experiences", label: "Experiences" },
];

function NavbarSessionControls({
  authLoading,
  isAuthenticated,
  role,
  logout,
  compact = false,
}: {
  authLoading: boolean;
  isAuthenticated: boolean;
  role: "admin" | "student" | null;
  logout: () => Promise<void>;
  compact?: boolean;
}) {
  const badgeClass = compact
    ? "whitespace-nowrap rounded-full border border-white/15 bg-white/8 px-3 py-2 text-xs font-semibold text-white/82"
    : "whitespace-nowrap rounded-full border border-white/15 bg-white/8 px-3 py-2 text-xs font-semibold text-white/82";
  const actionClass = compact
    ? "whitespace-nowrap rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/15"
    : "whitespace-nowrap rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/15";

  if (authLoading) {
    return (
      <span className="rounded-full px-4 py-2 text-sm font-semibold text-white/60">
        …
      </span>
    );
  }

  if (!isAuthenticated) {
    return (
      <Link
        href="/login"
        className="rounded-full bg-brand-gold px-4 py-2 text-sm font-semibold text-brand-greenDeep transition hover:bg-[#c79022]"
      >
        Login
      </Link>
    );
  }

  if (role === "admin") {
    return (
      <>
        <span className={badgeClass}>Admin Session Active</span>
        <Link href="/admin" className={actionClass}>
          Go to Admin Portal
        </Link>
        <button type="button" onClick={() => void logout()} className={actionClass}>
          Logout
        </button>
      </>
    );
  }

  return (
    <>
      <span className={badgeClass}>{role === "student" ? "Student Portal" : "Session Active"}</span>
      <button type="button" onClick={() => void logout()} className={actionClass}>
        Logout
      </button>
    </>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const { isAuthenticated, loading: authLoading, logout, role } = useAuthSession();
  const hasUnreadAnnouncements = true;
  const showPortalBrand = !authLoading && isAuthenticated;

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-portal-green text-white">
      <div className="page-shell flex min-h-20 items-center justify-between gap-6 py-3">
        <Link href="/" className="flex min-w-0 items-center gap-3">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 p-1.5">
            <Image
              src="/umatlogo.jpg"
              alt="UMaT logo"
              width={46}
              height={55}
              className="h-auto w-auto rounded-md object-contain"
              priority
            />
          </div>
          {showPortalBrand ? (
            <div className="min-w-0">
              <span className="inline-flex items-center rounded-full border border-brand-gold/40 bg-brand-gold/10 px-3 py-1 text-sm font-extrabold uppercase tracking-[0.24em] text-brand-gold">
                IKMS
              </span>
              <p className="mt-1 truncate text-xs font-semibold uppercase tracking-[0.14em] text-white/80 sm:text-sm">
                Student Knowledge Portal
              </p>
            </div>
          ) : (
            <div className="min-w-0">
              <p className="text-sm font-medium uppercase tracking-[0.24em] text-brand-gold">
                Training Unit
              </p>
              <p className="truncate text-sm font-semibold text-white sm:text-base">
                Internship Knowledge Management System
              </p>
            </div>
          )}
        </Link>

        <nav className="hidden items-center gap-2 lg:flex">
          {links.map((link) => {
            const isActive = pathname === link.href;

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`nav-pill ${
                  isActive
                    ? "bg-white/12 text-brand-gold"
                    : "text-white/84 hover:bg-white/10 hover:text-brand-gold"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <Link
            href="/announcements"
            aria-label="Announcements"
            className={`relative inline-flex h-11 w-11 items-center justify-center rounded-full border transition ${
              pathname === "/announcements"
                ? "border-brand-gold/50 bg-white/12 text-brand-gold"
                : "border-white/15 bg-white/6 text-white/88 hover:bg-white/10 hover:text-brand-gold"
            }`}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M15 17h5l-1.4-1.4a2 2 0 0 1-.6-1.4V11a6 6 0 1 0-12 0v3.2a2 2 0 0 1-.6 1.4L4 17h5" />
              <path d="M10 17a2 2 0 0 0 4 0" />
            </svg>
            {hasUnreadAnnouncements ? (
              <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-portal-green" />
            ) : null}
          </Link>
          <div className="ml-3 flex items-center gap-2 border-l border-white/10 pl-4">
            <NavbarSessionControls
              authLoading={authLoading}
              isAuthenticated={isAuthenticated}
              role={role}
              logout={logout}
            />
          </div>
        </nav>

        <div className="flex flex-wrap items-center justify-end gap-2 lg:hidden">
          <Link
            href="/announcements"
            aria-label="Announcements"
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M15 17h5l-1.4-1.4a2 2 0 0 1-.6-1.4V11a6 6 0 1 0-12 0v3.2a2 2 0 0 1-.6 1.4L4 17h5" />
              <path d="M10 17a2 2 0 0 0 4 0" />
            </svg>
            {hasUnreadAnnouncements ? (
              <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-portal-green" />
            ) : null}
          </Link>
          <NavbarSessionControls
            authLoading={authLoading}
            isAuthenticated={isAuthenticated}
            role={role}
            logout={logout}
            compact
          />
        </div>
      </div>

      <div className="page-shell pb-4 lg:hidden">
        <nav className="flex flex-wrap gap-2">
          {links.map((link) => {
            const isActive = pathname === link.href;

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`nav-pill border ${
                  isActive
                    ? "border-brand-gold/40 bg-white/10 text-brand-gold"
                    : "border-white/10 bg-white/5 text-white/84"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
