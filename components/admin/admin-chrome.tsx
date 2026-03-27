"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "@/services/auth";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", short: "Home" },
  { href: "/admin/insights", label: "AI analytics", short: "Insights" },
  { href: "/admin/articles", label: "Knowledge articles", short: "Articles" },
  { href: "/admin/companies", label: "Companies", short: "Companies" },
  { href: "/admin/templates", label: "Templates", short: "Templates" },
  {
    href: "/admin/resource-submissions",
    label: "Resource submissions",
    short: "Submissions",
  },
  { href: "/admin/experiences", label: "Experiences", short: "Experiences" },
  { href: "/admin/announcements", label: "Announcements", short: "News" },
  { href: "/admin/profiles", label: "Profiles", short: "Profiles" },
  { href: "/admin/categories", label: "Categories", short: "Categories" },
] as const;

const PAGE_TITLE: Record<string, string> = {
  "/admin": "Admin dashboard",
  "/admin/insights": "AI analytics",
  "/admin/articles": "Knowledge articles",
  "/admin/companies": "Companies",
  "/admin/templates": "Templates",
  "/admin/resource-submissions": "Resource submissions",
  "/admin/experiences": "Experiences",
  "/admin/announcements": "Announcements",
  "/admin/profiles": "Profiles",
  "/admin/categories": "Categories",
};

function titleForPath(pathname: string | null): string {
  if (!pathname) return "Admin";
  const exact = PAGE_TITLE[pathname];
  if (exact) return exact;
  return "Admin";
}

type AdminChromeProps = {
  children: React.ReactNode;
};

export function AdminChrome({ children }: AdminChromeProps) {
  const pathname = usePathname();
  const router = useRouter();
  const pageTitle = titleForPath(pathname);

  async function handleLogout() {
    await signOut();
    router.push("/");
    router.refresh();
  }

  const navLinkClass = (active: boolean) =>
    `whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-semibold transition md:whitespace-normal ${
      active
        ? "bg-white/15 text-white ring-1 ring-white/25"
        : "text-white/75 hover:bg-white/10 hover:text-white"
    }`;

  return (
    <div className="flex h-[100dvh] max-h-[100dvh] flex-col overflow-hidden bg-[#f8fafc] text-slate-900">
      {/* Top bar — same portal green family as public hub heroes */}
      <header className="relative z-40 shrink-0 border-b border-white/10 bg-gradient-to-r from-portal-green via-[#003d22] to-portal-green-dark shadow-[0_4px_24px_rgba(0,77,38,0.18)]">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          aria-hidden
        >
          <div className="absolute -right-16 top-0 h-40 w-40 rounded-full bg-white blur-3xl" />
        </div>
        <div className="relative flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex min-w-0 flex-1 items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 p-1">
              <Image
                src="/umatlogo.jpg"
                alt="UMaT"
                width={36}
                height={40}
                className="h-auto w-auto rounded-md object-contain"
              />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-emerald-100/90">
                Training Unit Management Portal
              </p>
              <h1 className="mt-1 truncate text-lg font-extrabold tracking-tight text-white sm:text-xl">
                {pageTitle}
              </h1>
              <p className="mt-0.5 text-xs text-white/70">
                University of Mines and Technology · Internship KMS
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
            <span className="rounded-full border border-brand-gold/35 bg-brand-gold/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-goldSoft">
              Administrator
            </span>
            <Link
              href="/"
              className="rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/15"
            >
              Back to student portal
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="rounded-lg bg-white px-4 py-2 text-xs font-bold uppercase tracking-wide text-portal-green shadow-sm transition hover:bg-brand-goldSoft"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      {/* Sidebar stays in view; main column scrolls independently */}
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <aside
          className="shrink-0 border-b border-white/10 bg-gradient-to-b from-portal-green via-[#003d22] to-portal-green-dark md:flex md:h-full md:w-[260px] md:flex-col md:border-b-0 md:border-r md:border-white/10"
        >
          <nav
            className="flex flex-row gap-1 overflow-x-auto px-3 py-3 md:min-h-0 md:flex-1 md:flex-col md:overflow-x-hidden md:overflow-y-auto md:px-4 md:py-6"
            aria-label="Admin navigation"
          >
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname === item.href ||
                    pathname?.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={navLinkClass(active)}
                >
                  <span className="md:hidden">{item.short}</span>
                  <span className="hidden md:inline">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden bg-[#f8fafc]">
          <div className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
