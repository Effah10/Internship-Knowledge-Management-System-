  import Image from "next/image";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-portal-green/20 bg-gradient-to-b from-portal-green to-portal-green-dark text-white">
      <div className="page-shell grid gap-10 py-12 md:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
        <div className="flex items-start gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 p-2">
            <Image
              src="/umatlogo.jpg"
              alt="UMaT logo"
              width={50}
              height={60}
              className="h-auto w-auto rounded-md object-contain"
            />
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-white/75">
              UMaT Training Unit
            </p>
            <p className="mt-2 text-2xl font-semibold text-white">
              Internship Knowledge Management System
            </p>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/80">
              A central portal for storing official internship guidance,
              sharing resources, and helping students reuse knowledge across
              academic years.
            </p>
          </div>
        </div>

        <div className="grid gap-8 text-sm text-white/80 sm:grid-cols-2 md:pt-1">
          <div>
            <p className="font-semibold text-white">Quick Links</p>
            <div className="mt-3 space-y-2">
              <Link
                href="/knowledge-base"
                className="block text-white/80 transition hover:text-white"
              >
                Knowledge Base
              </Link>
              <Link href="/templates" className="block text-white/80 transition hover:text-white">
                Templates
              </Link>
              <Link
                href="/announcements"
                className="block text-white/80 transition hover:text-white"
              >
                Announcements
              </Link>
            </div>
          </div>
          <div>
            <p className="font-semibold text-white">UMaT Official Portals</p>
            <div className="mt-3 space-y-2">
              <a
                href="https://student.umat.edu.gh/"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-white/80 transition hover:text-white"
              >
                UMaT Student Portal
              </a>
              <a
                href="https://portal.umat.edu.gh/"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-white/80 transition hover:text-white"
              >
                UMaT Portal
              </a>
              <a
                href="https://apply.umat.edu.gh/en"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-white/80 transition hover:text-white"
              >
                UMaT Admission Portal
              </a>
              <a
                href="https://olp.umat.edu.gh/"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-white/80 transition hover:text-white"
              >
                Student VLE Portal
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="page-shell flex flex-col gap-2 py-5 text-xs uppercase tracking-[0.18em] text-white/65 sm:flex-row sm:items-center sm:justify-between">
          <p>UMaT Training Unit Prototype</p>
          <p>Institutional knowledge for internship support</p>
        </div>
      </div>
    </footer>
  );
}
