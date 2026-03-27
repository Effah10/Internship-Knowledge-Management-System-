"use client";

import { type FormEvent, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { submitStudentResourceSuggestionAction } from "./actions";

export function UploadResourceForm() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    setErrorMessage(null);
    setSuccessMessage(null);
    startTransition(async () => {
      const result = await submitStudentResourceSuggestionAction(formData);
      if (!result.ok) {
        setErrorMessage(result.message);
        return;
      }
      setSuccessMessage(result.message);
      form.reset();
      router.refresh();
    });
  }

  return (
    <div className="overflow-hidden rounded-[30px] border border-slate-200/90 bg-white shadow-[0_18px_52px_rgba(0,77,38,0.08)]">
      <div className="border-b border-slate-200/80 bg-gradient-to-r from-[#f8fcfa] via-white to-[#f4faf7] px-6 py-6 sm:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-green">
          New suggestion
        </p>
        <h2 className="mt-2 text-xl font-extrabold text-slate-900 sm:text-2xl">
          Upload a file for review
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
          Complete the fields below. This creates a pending request—it does not add a
          card to the public Templates page until it is approved.
        </p>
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
          <section className="rounded-[22px] border border-slate-200/80 bg-[#fbfcfc] p-5 sm:p-6">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
              Details
            </p>
            <div className="mt-4 grid gap-5">
              <label className="block space-y-2">
                <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  Title
                </span>
                <input
                  name="title"
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none ring-portal-green/20 transition placeholder:text-slate-400 focus:border-portal-green/35 focus:ring-2"
                  placeholder="e.g. CV checklist for interns"
                />
              </label>

              <label className="block space-y-2">
                <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  Description
                </span>
                <textarea
                  name="description"
                  required
                  rows={4}
                  className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none ring-portal-green/20 transition placeholder:text-slate-400 focus:border-portal-green/35 focus:ring-2"
                  placeholder="What is this file and how should it be used?"
                />
              </label>
            </div>
          </section>

          <section className="rounded-[22px] border border-slate-200/80 bg-white p-5 sm:p-6">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
              Attachment
            </p>
            <label className="mt-4 block space-y-2">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                File
              </span>
              <input
                name="file"
                type="file"
                required
                className="w-full rounded-xl border border-slate-200 bg-[#fcfdfd] px-3 py-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-portal-green file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-white"
              />
              <p className="text-xs leading-relaxed text-slate-500">
                One attachment per submission. Supported types depend on your browser; keep
                files clear and appropriately named.
              </p>
            </label>
          </section>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200/80 pt-2">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center justify-center rounded-full bg-portal-green px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-portal-green-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending ? "Submitting..." : "Submit suggestion"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
