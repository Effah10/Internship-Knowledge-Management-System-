"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { submitStudentExperienceAction } from "./actions";

type SubmitExperienceFormProps = {
  defaultStudentName: string;
};

type FormState = {
  studentName: string;
  companyName: string;
  role: string;
  lessonsLearnt: string;
  challenges: string;
  advice: string;
  status: "draft";
};

function createInitialState(defaultStudentName: string): FormState {
  return {
    studentName: defaultStudentName,
    companyName: "",
    role: "",
    lessonsLearnt: "",
    challenges: "",
    advice: "",
    status: "draft",
  };
}

export function SubmitExperienceForm({
  defaultStudentName,
}: SubmitExperienceFormProps) {
  const initialState = useMemo(
    () => createInitialState(defaultStudentName),
    [defaultStudentName],
  );
  const [form, setForm] = useState<FormState>(initialState);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function validateForm() {
    if (!form.studentName.trim()) return "Student name is required.";
    if (!form.companyName.trim()) return "Company name is required.";
    if (!form.role.trim()) return "Role is required.";
    if (!form.lessonsLearnt.trim()) return "Lessons learnt is required.";
    if (!form.challenges.trim()) return "Challenges is required.";
    if (!form.advice.trim()) return "Advice is required.";
    return null;
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const validationError = validateForm();
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    startTransition(async () => {
      const result = await submitStudentExperienceAction({
        studentName: form.studentName.trim(),
        companyName: form.companyName.trim(),
        role: form.role.trim(),
        lessonsLearnt: form.lessonsLearnt.trim(),
        challenges: form.challenges.trim(),
        advice: form.advice.trim(),
      });

      if (!result.ok) {
        setErrorMessage(result.message);
        return;
      }

      setForm(createInitialState(defaultStudentName));
      setSuccessMessage(result.message);
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(260px,320px)_minmax(0,1fr)]">
      <aside className="space-y-5 lg:sticky lg:top-24 lg:h-fit">
        <div className="overflow-hidden rounded-[28px] border border-portal-green/15 bg-gradient-to-br from-portal-green via-[#00572b] to-portal-green-dark p-6 text-white shadow-[0_20px_50px_rgba(0,77,38,0.2)]">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-white/70">
            Student submission
          </p>
          <h2 className="mt-3 text-2xl font-extrabold leading-tight">
            Share your internship experience
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/80">
            Help future students prepare better by documenting what you learnt,
            what challenged you, and what advice made the biggest difference.
          </p>

          <div className="mt-6 rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/70">
              Submission status
            </p>
            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white">
                Draft
              </span>
              <span className="text-xs text-white/75">Saved for review first</span>
            </div>
          </div>
        </div>

        <div className="rounded-[28px] border border-slate-200/90 bg-white p-6 shadow-[0_16px_44px_rgba(15,23,42,0.06)]">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-green">
            Before you submit
          </p>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600">
            <li className="flex gap-3">
              <span className="mt-0.5 text-portal-green">•</span>
              Write clearly about your actual internship role and company.
            </li>
            <li className="flex gap-3">
              <span className="mt-0.5 text-portal-green">•</span>
              Mention practical lessons other students can really apply.
            </li>
            <li className="flex gap-3">
              <span className="mt-0.5 text-portal-green">•</span>
              Keep your advice honest, useful, and professional.
            </li>
          </ul>

          <Link
            href="/experiences"
            className="mt-6 inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-portal-green/30 hover:text-portal-green"
          >
            Back to experiences
          </Link>
        </div>
      </aside>

      <div className="rounded-[30px] border border-slate-200/90 bg-white shadow-[0_18px_52px_rgba(0,77,38,0.08)]">
        <div className="border-b border-slate-200/80 bg-gradient-to-r from-[#f8fcfa] via-white to-[#f4faf7] px-6 py-6 sm:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-green">
                Experience form
              </p>
              <h3 className="mt-2 text-2xl font-extrabold text-slate-900">
                Complete the details below
              </h3>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                Fill in each section carefully so your experience can be reviewed
                and shared in a way that is useful to other students.
              </p>
            </div>
            <div className="rounded-2xl border border-portal-green/10 bg-white px-4 py-3 text-sm shadow-sm">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500">
                Status
              </p>
              <p className="mt-1 font-semibold text-portal-green">Draft review</p>
            </div>
          </div>
        </div>

        <div className="px-6 py-6 sm:px-8 sm:py-8">
          {errorMessage ? (
            <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
              {errorMessage}
            </div>
          ) : null}

          {successMessage ? (
            <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
              {successMessage}
            </div>
          ) : null}

          <form className="grid gap-6" onSubmit={handleSubmit}>
            <section className="grid gap-5 rounded-[26px] border border-slate-200/80 bg-[#fbfcfc] p-5 sm:p-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-green">
                  Basic details
                </p>
                <p className="mt-2 text-sm text-slate-600">
                  Start with the main details of your placement.
                </p>
              </div>

              <label className="block space-y-2">
                <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  Student name
                </span>
                <input
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none ring-portal-green/20 transition placeholder:text-slate-400 focus:border-portal-green/35 focus:ring-2"
                  value={form.studentName}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      studentName: event.target.value,
                    }))
                  }
                  placeholder="Enter your full name"
                />
              </label>

              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    Company name
                  </span>
                  <input
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none ring-portal-green/20 transition placeholder:text-slate-400 focus:border-portal-green/35 focus:ring-2"
                    value={form.companyName}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        companyName: event.target.value,
                      }))
                    }
                    placeholder="e.g. Ghana Manganese Company"
                  />
                </label>

                <label className="block space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    Role
                  </span>
                  <input
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none ring-portal-green/20 transition placeholder:text-slate-400 focus:border-portal-green/35 focus:ring-2"
                    value={form.role}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        role: event.target.value,
                      }))
                    }
                    placeholder="e.g. IT Intern"
                  />
                </label>
              </div>
            </section>

            <section className="grid gap-5 rounded-[26px] border border-slate-200/80 bg-white p-5 sm:p-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-green">
                  Your reflection
                </p>
                <p className="mt-2 text-sm text-slate-600">
                  Focus on what future students should know from your experience.
                </p>
              </div>

              <label className="block space-y-2">
                <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  Lessons learnt
                </span>
                <textarea
                  rows={5}
                  className="w-full resize-y rounded-2xl border border-slate-200 bg-[#fcfdfd] px-4 py-3 text-sm outline-none ring-portal-green/20 transition placeholder:text-slate-400 focus:border-portal-green/35 focus:bg-white focus:ring-2"
                  value={form.lessonsLearnt}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      lessonsLearnt: event.target.value,
                    }))
                  }
                  placeholder="What important skills, tools, or workplace lessons did you gain?"
                />
              </label>

              <label className="block space-y-2">
                <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  Challenges
                </span>
                <textarea
                  rows={5}
                  className="w-full resize-y rounded-2xl border border-slate-200 bg-[#fcfdfd] px-4 py-3 text-sm outline-none ring-portal-green/20 transition placeholder:text-slate-400 focus:border-portal-green/35 focus:bg-white focus:ring-2"
                  value={form.challenges}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      challenges: event.target.value,
                    }))
                  }
                  placeholder="What difficulties did you face, and how did you respond to them?"
                />
              </label>

              <label className="block space-y-2">
                <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  Advice
                </span>
                <textarea
                  rows={5}
                  className="w-full resize-y rounded-2xl border border-slate-200 bg-[#fcfdfd] px-4 py-3 text-sm outline-none ring-portal-green/20 transition placeholder:text-slate-400 focus:border-portal-green/35 focus:bg-white focus:ring-2"
                  value={form.advice}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      advice: event.target.value,
                    }))
                  }
                  placeholder="What practical advice would you give to the next student going there?"
                />
              </label>
            </section>

            <section className="rounded-[26px] border border-portal-green/10 bg-[#f6fbf8] p-5 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-green">
                    Submission status
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Your experience will be submitted to the shared database and
                    kept as a draft for review.
                  </p>
                </div>
                <div className="min-w-[180px] rounded-2xl border border-portal-green/10 bg-white px-4 py-3 shadow-sm">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500">
                    Current status
                  </p>
                  <p className="mt-1 font-semibold text-portal-green">Draft</p>
                </div>
              </div>
            </section>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-2">
              <p className="text-sm text-slate-500">
                Review your entries before submitting.
              </p>
              <button
                type="submit"
                disabled={isPending}
                className="inline-flex items-center justify-center rounded-full bg-portal-green px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-portal-green-dark disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isPending ? "Submitting..." : "Submit experience"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
