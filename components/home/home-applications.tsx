import Link from "next/link";

const APPLICATIONS = [
  {
    step: "01",
    title: "Admission Portal",
    body: (
      <>
        Welcome to our Admission Portal, your entry to a brighter future.{" "}
        <span className="font-bold text-slate-900">Apply Now</span>
      </>
    ),
    href: "https://apply.umat.edu.gh/en",
    bg: "bg-[#e8e8ea]",
    textAccent: false,
  },
  {
    step: "02",
    title: "Student Information Manager",
    body: (
      <>
        Access all academic information on the Student Information Manager.{" "}
        <span className="font-bold text-slate-900">Click Here</span>
      </>
    ),
    href: "https://student.umat.edu.gh/",
    bg: "bg-[#e8e8ea]",
    textAccent: false,
  },
  {
    step: "03",
    title: "Online Learning (VLE)",
    body: (
      <>
        Empower your learning journey with our comprehensive online learning
        platform.{" "}
        <span className="font-bold text-portal-green">Click Here</span>
      </>
    ),
    href: "https://olp.umat.edu.gh/",
    bg: "bg-[#e8e8ea]",
    textAccent: true,
  },
] as const;

export function HomeApplications() {
  return (
    <section className="relative bg-[#f8fafc] py-16 sm:py-20">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-slate-200/45 to-transparent"
        aria-hidden
      />
      <div className="page-shell">
        <h2 className="text-center text-2xl font-extrabold uppercase tracking-[0.12em] text-slate-900 sm:text-3xl">
          Applications
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-slate-600">
          Quick access to essential UMaT digital services for admissions,
          student records, and online learning.
        </p>

        <div className="relative mt-14 grid gap-8 md:grid-cols-3 md:gap-6 lg:gap-8">
          {/* Flow arrows — desktop */}
          <div
            className="pointer-events-none absolute left-0 right-0 top-[42%] hidden h-8 md:block lg:top-[40%]"
            aria-hidden
          >
            <svg
              className="mx-auto h-full w-[88%] max-w-4xl text-slate-300"
              viewBox="0 0 800 40"
              fill="none"
            >
              <path
                d="M 120 20 Q 200 4 280 20 T 400 20 T 520 20 T 680 20"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeDasharray="6 6"
              />
              <path
                d="M 672 14 L 682 20 L 672 26"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {APPLICATIONS.map((app) => (
            <Link
              key={app.step}
              href={app.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`group relative overflow-hidden rounded-tl-[3rem] rounded-br-[3rem] ${app.bg} p-8 pb-10 shadow-[0_20px_50px_rgba(0,0,0,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_28px_60px_rgba(0,77,38,0.12)]`}
            >
              <span className="absolute left-6 top-6 flex h-11 w-11 items-center justify-center rounded-full bg-white text-sm font-bold text-slate-700 shadow-md ring-1 ring-black/5">
                {app.step}
              </span>
              <div className="mt-14">
                <h3 className="text-lg font-extrabold uppercase leading-snug tracking-tight text-slate-900">
                  {app.title}
                </h3>
                <p
                  className={`mt-4 text-sm leading-relaxed ${app.textAccent ? "text-portal-green" : "text-slate-700"}`}
                >
                  {app.body}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
