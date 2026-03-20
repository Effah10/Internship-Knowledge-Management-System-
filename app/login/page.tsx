"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { resolvePostLoginPath } from "@/lib/services/auth";

type Role = "student" | "admin";

const initialForm = {
  name: "",
  number: "",
  className: "",
  year: "",
  email: "",
  password: "",
};

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState<Role>("student");
  const [form, setForm] = useState(initialForm);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push(resolvePostLoginPath(role));
  }

  return (
    <div className="content-shell">
      <PageHeader
        eyebrow="Login"
        title="Access the internship knowledge portal as a student or admin."
        description="This is a UI-only sign in page for now. Use the role switcher below to preview the different entry paths without full authentication."
      />

      <section className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="card-surface border-brand-green/10 p-6 sm:p-7">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-brand-gold">
            Access Roles
          </p>
          <h2 className="mt-3 text-2xl font-semibold text-brand-ink">
            Choose how you want to enter
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Students access learning resources and reusable guidance. Admins
            access the management workspace for institutional content.
          </p>

          <div className="mt-6 grid gap-3">
            <button
              type="button"
              onClick={() => setRole("student")}
              className={`rounded-[1.35rem] border px-4 py-4 text-left transition ${
                role === "student"
                  ? "border-brand-green bg-brand-green text-white shadow-[0_16px_30px_rgba(22,92,54,0.16)]"
                  : "border-brand-green/10 bg-white text-brand-ink hover:border-brand-gold/40"
              }`}
            >
              <p className="text-sm font-semibold uppercase tracking-[0.2em]">
                Student Access
              </p>
              <p
                className={`mt-2 text-sm leading-6 ${
                  role === "student" ? "text-white/78" : "text-slate-600"
                }`}
              >
                For internship applicants and current students using the
                knowledge portal.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setRole("admin")}
              className={`rounded-[1.35rem] border px-4 py-4 text-left transition ${
                role === "admin"
                  ? "border-brand-green bg-brand-green text-white shadow-[0_16px_30px_rgba(22,92,54,0.16)]"
                  : "border-brand-green/10 bg-white text-brand-ink hover:border-brand-gold/40"
              }`}
            >
              <p className="text-sm font-semibold uppercase tracking-[0.2em]">
                Admin Access
              </p>
              <p
                className={`mt-2 text-sm leading-6 ${
                  role === "admin" ? "text-white/78" : "text-slate-600"
                }`}
              >
                For Training Unit staff managing articles, notices, templates,
                and company records.
              </p>
            </button>
          </div>

          <div className="mt-6 rounded-[1.5rem] border border-brand-gold/20 bg-[#fbf6e7] p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-gold">
              Demo Credentials
            </p>
            <div className="mt-3 space-y-2 text-sm leading-6 text-brand-ink">
              <p>`Student:` `student@umat.edu.gh` / `student123`</p>
              <p>`Admin:` `admin@umat.edu.gh` / `admin123`</p>
            </div>
          </div>
        </aside>

        <section className="card-surface border-brand-green/10 p-6 sm:p-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-brand-gold">
                {role === "student" ? "Student Login" : "Admin Login"}
              </p>
              <h2 className="mt-2 text-3xl font-semibold text-brand-ink">
                {role === "student"
                  ? "Sign in to continue learning"
                  : "Sign in to manage the portal"}
              </h2>
            </div>
            <span className="rounded-full bg-brand-mist px-4 py-2 text-sm font-semibold text-brand-green">
              {role === "student" ? "Student interface" : "Admin interface"}
            </span>
          </div>

          <form className="mt-8 grid gap-5 md:grid-cols-2" onSubmit={handleSubmit}>
            <label className="block">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                Name
              </span>
              <input
                type="text"
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
                placeholder={role === "student" ? "Enter full name" : "Enter staff name"}
                className="w-full rounded-2xl border border-brand-green/15 bg-brand-mist px-4 py-3 text-sm text-brand-ink outline-none transition focus:border-brand-gold/60 focus:bg-white"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                Number
              </span>
              <input
                type="text"
                value={form.number}
                onChange={(event) =>
                  setForm({ ...form, number: event.target.value })
                }
                placeholder={role === "student" ? "Index number" : "Staff number"}
                className="w-full rounded-2xl border border-brand-green/15 bg-brand-mist px-4 py-3 text-sm text-brand-ink outline-none transition focus:border-brand-gold/60 focus:bg-white"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                Class
              </span>
              <input
                type="text"
                value={form.className}
                onChange={(event) =>
                  setForm({ ...form, className: event.target.value })
                }
                placeholder={role === "student" ? "e.g. BSc Mining Engineering" : "Department or unit"}
                className="w-full rounded-2xl border border-brand-green/15 bg-brand-mist px-4 py-3 text-sm text-brand-ink outline-none transition focus:border-brand-gold/60 focus:bg-white"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                Year
              </span>
              <input
                type="text"
                value={form.year}
                onChange={(event) =>
                  setForm({ ...form, year: event.target.value })
                }
                placeholder={role === "student" ? "e.g. Level 300" : "e.g. 2026"}
                className="w-full rounded-2xl border border-brand-green/15 bg-brand-mist px-4 py-3 text-sm text-brand-ink outline-none transition focus:border-brand-gold/60 focus:bg-white"
              />
            </label>

            <label className="block md:col-span-2">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                Email
              </span>
              <input
                type="email"
                value={form.email}
                onChange={(event) =>
                  setForm({ ...form, email: event.target.value })
                }
                placeholder="Enter email address"
                className="w-full rounded-2xl border border-brand-green/15 bg-brand-mist px-4 py-3 text-sm text-brand-ink outline-none transition focus:border-brand-gold/60 focus:bg-white"
              />
            </label>

            <label className="block md:col-span-2">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                Password
              </span>
              <input
                type="password"
                value={form.password}
                onChange={(event) =>
                  setForm({ ...form, password: event.target.value })
                }
                placeholder="Enter password"
                className="w-full rounded-2xl border border-brand-green/15 bg-brand-mist px-4 py-3 text-sm text-brand-ink outline-none transition focus:border-brand-gold/60 focus:bg-white"
              />
            </label>

            <div className="md:col-span-2 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm leading-6 text-slate-500">
                Demo routing only: student login opens the knowledge hub, admin
                login opens the admin workspace.
              </p>
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-full bg-brand-gold px-6 py-3 text-sm font-semibold text-brand-greenDeep transition hover:bg-[#c79022]"
              >
                Login
              </button>
            </div>
          </form>
        </section>
      </section>
    </div>
  );
}
