import Image from "next/image";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-brand-green/10 bg-brand-greenDeep text-white">
      <div className="page-shell grid gap-8 py-10 md:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)]">
        <div className="flex items-start gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/10 p-2">
            <Image
              src="/umatlogo.jpg"
              alt="UMaT logo"
              width={50}
              height={60}
              className="h-auto w-auto rounded-md object-contain"
            />
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand-gold">
              UMaT Training Unit
            </p>
            <p className="mt-2 text-2xl font-semibold text-white">
              Internship Knowledge Management System
            </p>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/72">
              A central portal for storing official internship guidance,
              sharing resources, and helping students reuse knowledge across
              academic years.
            </p>
          </div>
        </div>

        <div className="grid gap-6 text-sm text-white/72 sm:grid-cols-2">
          <div>
            <p className="font-semibold text-white">Quick Links</p>
            <div className="mt-3 space-y-2">
              <Link
                href="/knowledge-base"
                className="block text-white/72 hover:text-brand-gold"
              >
                Knowledge Base
              </Link>
              <Link href="/templates" className="block text-white/72 hover:text-brand-gold">
                Templates
              </Link>
              <Link
                href="/announcements"
                className="block text-white/72 hover:text-brand-gold"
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
                className="block text-white/72 hover:text-brand-gold"
              >
                UMaT Student Portal
              </a>
              <a
                href="https://portal.umat.edu.gh/"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-white/72 hover:text-brand-gold"
              >
                UMaT Portal
              </a>
              <a
                href="https://apply.umat.edu.gh/en"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-white/72 hover:text-brand-gold"
              >
                UMaT Admission Portal
              </a>
              <a
                href="https://olp.umat.edu.gh/"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-white/72 hover:text-brand-gold"
              >
                Student VLE Portal
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="page-shell flex flex-col gap-2 py-4 text-xs uppercase tracking-[0.18em] text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>UMaT Training Unit Prototype</p>
          <p>Institutional knowledge for internship support</p>
        </div>
      </div>
    </footer>
  );
}
