"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, useTransition } from "react";
import { AdminModal } from "@/components/admin/admin-modal";
import type { Experience } from "@/lib/types/entities";
import {
  createExperienceAction,
  deleteExperienceAction,
  updateExperienceStatusAction,
  updateExperienceAction,
} from "./actions";

type AdminExperiencesClientProps = {
  initialExperiences: Experience[];
  fetchError: string | null;
};

type FormState = {
  studentName: string;
  companyName: string;
  role: string;
  lessonsLearnt: string;
  challenges: string;
  advice: string;
  status: "draft" | "published" | "archived";
};

const statusOptions: Array<{ label: string; value: FormState["status"] }> = [
  { label: "Draft", value: "draft" },
  { label: "Published", value: "published" },
  { label: "Archived", value: "archived" },
];

const emptyForm: FormState = {
  studentName: "",
  companyName: "",
  role: "",
  lessonsLearnt: "",
  challenges: "",
  advice: "",
  status: "published",
};

function experienceToForm(experience: Experience): FormState {
  const statusText = (experience.status ?? "").toLowerCase();
  const status =
    statusText === "draft" || statusText === "published" || statusText === "archived"
      ? (statusText as FormState["status"])
      : "published";
  return {
    studentName: experience.studentName,
    companyName: experience.company,
    role: experience.role,
    lessonsLearnt: experience.lessonsLearnt,
    challenges: experience.challengesFaced,
    advice: experience.advice,
    status,
  };
}

function rowStatusValue(status: string | undefined): FormState["status"] {
  const v = (status ?? "").toLowerCase();
  return v === "draft" || v === "published" || v === "archived" ? v : "draft";
}

export function AdminExperiencesClient({
  initialExperiences,
  fetchError,
}: AdminExperiencesClientProps) {
  const router = useRouter();
  const [experiences, setExperiences] = useState(initialExperiences);
  const [banner, setBanner] = useState<{
    type: "success" | "error" | "warning";
    message: string;
  } | null>(fetchError ? { type: "error", message: fetchError } : null);
  const [modal, setModal] = useState<
    | { mode: "create" | "edit"; experienceId?: string }
    | { mode: "delete"; experience: Experience }
    | null
  >(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setExperiences(initialExperiences);
  }, [initialExperiences]);

  const closeModal = useCallback(() => {
    setModal(null);
    setFormError(null);
  }, []);

  const openCreate = useCallback(() => {
    setForm(emptyForm);
    setFormError(null);
    setModal({ mode: "create" });
  }, []);

  const openEdit = useCallback((experience: Experience) => {
    setForm(experienceToForm(experience));
    setFormError(null);
    setModal({ mode: "edit", experienceId: experience.id });
  }, []);

  const openDelete = useCallback((experience: Experience) => {
    setModal({ mode: "delete", experience });
  }, []);

  const validateForm = useCallback(() => {
    if (!form.studentName.trim()) return "Student name is required.";
    if (!form.companyName.trim()) return "Company name is required.";
    if (!form.role.trim()) return "Role is required.";
    if (!form.lessonsLearnt.trim()) return "Lessons learnt is required.";
    if (!form.challenges.trim()) return "Challenges is required.";
    if (!form.advice.trim()) return "Advice is required.";
    return null;
  }, [form]);

  const submitForm = useCallback(() => {
    const err = validateForm();
    if (err) {
      setFormError(err);
      return;
    }

    const input = {
      studentName: form.studentName.trim(),
      companyName: form.companyName.trim(),
      role: form.role.trim(),
      lessonsLearnt: form.lessonsLearnt.trim(),
      challenges: form.challenges.trim(),
      advice: form.advice.trim(),
      status: form.status,
    };

    startTransition(async () => {
      if (modal?.mode === "create") {
        const result = await createExperienceAction(input);
        if (!result.ok) {
          setFormError(result.message);
          setBanner({ type: "error", message: result.message });
          return;
        }
        if (result.experiences) {
          setExperiences(result.experiences);
        }
        setBanner(
          result.warning
            ? { type: "warning", message: result.warning }
            : { type: "success", message: "Experience created." },
        );
        closeModal();
        router.refresh();
        return;
      }

      if (modal?.mode === "edit" && modal.experienceId) {
        const result = await updateExperienceAction(modal.experienceId, input);
        if (!result.ok) {
          setFormError(result.message);
          setBanner({ type: "error", message: result.message });
          return;
        }
        if (result.experiences) {
          setExperiences(result.experiences);
        }
        setBanner(
          result.warning
            ? { type: "warning", message: result.warning }
            : { type: "success", message: "Experience updated." },
        );
        closeModal();
        router.refresh();
      }
    });
  }, [closeModal, form, modal, router, validateForm]);

  const confirmDelete = useCallback(() => {
    if (!modal || modal.mode !== "delete") return;
    startTransition(async () => {
      const result = await deleteExperienceAction(modal.experience.id);
      if (!result.ok) {
        setBanner({ type: "error", message: result.message });
        return;
      }
      if (result.experiences) {
        setExperiences(result.experiences);
      }
      setBanner(
        result.warning
          ? { type: "warning", message: result.warning }
          : { type: "success", message: "Experience deleted." },
      );
      closeModal();
      router.refresh();
    });
  }, [closeModal, modal, router]);

  const updateStatus = useCallback(
    (experienceId: string, nextStatus: FormState["status"]) => {
      startTransition(async () => {
        const result = await updateExperienceStatusAction(experienceId, nextStatus);
        if (!result.ok) {
          setBanner({ type: "error", message: result.message ?? "Could not update status." });
          return;
        }
        if (result.experiences) {
          setExperiences(result.experiences);
        }
        setBanner(
          result.warning
            ? { type: "warning", message: result.warning }
            : { type: "success", message: `Status updated to ${nextStatus}.` },
        );
        router.refresh();
      });
    },
    [router],
  );

  return (
    <div className="space-y-6">
      {banner ? (
        <div
          role="status"
          className={`rounded-2xl border px-4 py-3 text-sm font-medium ${
            banner.type === "success"
              ? "border-emerald-200/80 bg-emerald-50 text-emerald-900"
              : banner.type === "warning"
                ? "border-amber-200/90 bg-amber-50 text-amber-950"
                : "border-red-200/90 bg-red-50 text-red-900"
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <span>{banner.message}</span>
            <button
              type="button"
              onClick={() => setBanner(null)}
              className="shrink-0 rounded-lg px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-slate-600 hover:bg-white/60"
            >
              Dismiss
            </button>
          </div>
        </div>
      ) : null}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-green">
            Experience Archive
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
            Student Experiences
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Manage stories with lessons learnt, challenges, advice, and status.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center rounded-xl bg-portal-green px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#003d22]"
        >
          Add experience
        </button>
      </div>

      {experiences.length === 0 && !fetchError ? (
        <div className="rounded-2xl border border-dashed border-slate-200/90 bg-white p-10 text-center shadow-[0_12px_40px_rgba(0,77,38,0.06)]">
          <p className="text-base font-semibold text-slate-800">No experiences yet</p>
          <p className="mt-2 text-sm text-slate-600">
            Add your first student experience.
          </p>
        </div>
      ) : null}

      {experiences.length > 0 ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_12px_40px_rgba(0,77,38,0.06)]">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200/90 text-left text-sm">
              <thead className="bg-[#f8fafc] text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
                <tr>
                  <th className="px-4 py-3 sm:px-5">Student</th>
                  <th className="px-4 py-3 sm:px-5">Company</th>
                  <th className="px-4 py-3 sm:px-5">Role</th>
                  <th className="px-4 py-3 sm:px-5">Status</th>
                  <th className="px-4 py-3 text-right sm:px-5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {experiences.map((experience) => (
                  <tr key={experience.id} className="align-top hover:bg-slate-50/80">
                    <td className="px-4 py-3 font-semibold text-slate-900 sm:px-5">
                      {experience.studentName}
                    </td>
                    <td className="px-4 py-3 text-slate-700 sm:px-5">{experience.company}</td>
                    <td className="px-4 py-3 text-slate-700 sm:px-5">{experience.role}</td>
                    <td className="px-4 py-3 text-slate-700 sm:px-5">
                      <label className="sr-only" htmlFor={`status-${experience.id}`}>
                        Change status for {experience.studentName}
                      </label>
                      <select
                        id={`status-${experience.id}`}
                        value={rowStatusValue(experience.status)}
                        disabled={isPending}
                        onChange={(e) =>
                          updateStatus(
                            experience.id,
                            e.target.value as FormState["status"],
                          )
                        }
                        className="w-[132px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wide text-slate-700 outline-none ring-portal-green/20 transition focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {statusOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right sm:px-5">
                      <div className="flex flex-wrap justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(experience)}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-portal-green/40 hover:text-portal-green"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => openDelete(experience)}
                          className="rounded-lg border border-red-200/80 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {modal?.mode === "create" || modal?.mode === "edit" ? (
        <AdminModal
          title={modal.mode === "create" ? "New experience" : "Edit experience"}
          description={
            modal.mode === "create"
              ? "Add a student experience record."
              : "Update student experience details."
          }
          onClose={closeModal}
        >
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              submitForm();
            }}
          >
            {formError ? (
              <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
                {formError}
              </p>
            ) : null}

            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">Student Name</span>
              <input
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none ring-portal-green/20 focus:ring-2"
                value={form.studentName}
                onChange={(e) => setForm((p) => ({ ...p, studentName: e.target.value }))}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">Company Name</span>
              <input
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none ring-portal-green/20 focus:ring-2"
                value={form.companyName}
                onChange={(e) => setForm((p) => ({ ...p, companyName: e.target.value }))}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">Role</span>
              <input
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none ring-portal-green/20 focus:ring-2"
                value={form.role}
                onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">Lessons Learnt</span>
              <textarea
                rows={4}
                className="w-full resize-y rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none ring-portal-green/20 focus:ring-2"
                value={form.lessonsLearnt}
                onChange={(e) => setForm((p) => ({ ...p, lessonsLearnt: e.target.value }))}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">Challenges</span>
              <textarea
                rows={4}
                className="w-full resize-y rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none ring-portal-green/20 focus:ring-2"
                value={form.challenges}
                onChange={(e) => setForm((p) => ({ ...p, challenges: e.target.value }))}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">Advice</span>
              <textarea
                rows={4}
                className="w-full resize-y rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none ring-portal-green/20 focus:ring-2"
                value={form.advice}
                onChange={(e) => setForm((p) => ({ ...p, advice: e.target.value }))}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">Status</span>
              <select
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none ring-portal-green/20 focus:ring-2"
                value={form.status}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    status: e.target.value as FormState["status"],
                  }))
                }
              >
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex flex-wrap justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={closeModal}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="rounded-xl bg-portal-green px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#003d22] disabled:opacity-60"
              >
                {isPending ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        </AdminModal>
      ) : null}

      {modal?.mode === "delete" ? (
        <AdminModal
          title="Delete experience?"
          description={`This will permanently remove the record from "${modal.experience.studentName}". This action cannot be undone.`}
          onClose={closeModal}
        >
          <div className="flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={closeModal}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={confirmDelete}
              className="rounded-xl bg-red-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:opacity-60"
            >
              {isPending ? "Deleting..." : "Delete"}
            </button>
          </div>
        </AdminModal>
      ) : null}
    </div>
  );
}

