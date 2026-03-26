"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, useTransition } from "react";
import { AdminModal } from "@/components/admin/admin-modal";
import type { Announcement } from "@/lib/types/entities";
import {
  createAnnouncementAction,
  deleteAnnouncementAction,
  updateAnnouncementAction,
} from "./actions";

type AdminAnnouncementsClientProps = {
  initialAnnouncements: Announcement[];
  fetchError: string | null;
};

type FormState = {
  title: string;
  content: string;
  isImportant: boolean;
};

const emptyForm: FormState = {
  title: "",
  content: "",
  isImportant: false,
};

function announcementToForm(announcement: Announcement): FormState {
  return {
    title: announcement.title,
    content: announcement.summary,
    isImportant: Boolean(announcement.important),
  };
}

function formatDate(value?: string) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value.slice(0, 10);
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function AdminAnnouncementsClient({
  initialAnnouncements,
  fetchError,
}: AdminAnnouncementsClientProps) {
  const router = useRouter();
  const [announcements, setAnnouncements] = useState(initialAnnouncements);
  const [banner, setBanner] = useState<{
    type: "success" | "error" | "warning";
    message: string;
  } | null>(fetchError ? { type: "error", message: fetchError } : null);
  const [modal, setModal] = useState<
    | { mode: "create" | "edit"; announcementId?: string }
    | { mode: "delete"; announcement: Announcement }
    | null
  >(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setAnnouncements(initialAnnouncements);
  }, [initialAnnouncements]);

  const openCreate = useCallback(() => {
    setForm(emptyForm);
    setFormError(null);
    setModal({ mode: "create" });
  }, []);

  const openEdit = useCallback((announcement: Announcement) => {
    setForm(announcementToForm(announcement));
    setFormError(null);
    setModal({ mode: "edit", announcementId: announcement.id });
  }, []);

  const openDelete = useCallback((announcement: Announcement) => {
    setModal({ mode: "delete", announcement });
  }, []);

  const closeModal = useCallback(() => {
    setModal(null);
    setFormError(null);
  }, []);

  const handleFormField = useCallback(
    (field: keyof FormState, value: string | boolean) => {
      setForm((prev) => ({ ...prev, [field]: value }));
    },
    [],
  );

  const validateForm = useCallback(() => {
    if (!form.title.trim()) return "Title is required.";
    if (!form.content.trim()) return "Content is required.";
    return null;
  }, [form]);

  const submitForm = useCallback(() => {
    const err = validateForm();
    if (err) {
      setFormError(err);
      return;
    }

    const input = {
      title: form.title.trim(),
      content: form.content.trim(),
      isImportant: form.isImportant,
    };

    startTransition(async () => {
      if (modal?.mode === "create") {
        const result = await createAnnouncementAction(input);
        if (!result.ok) {
          setFormError(result.message);
          setBanner({ type: "error", message: result.message });
          return;
        }

        if (result.announcements) {
          setAnnouncements(result.announcements);
        }

        setBanner(
          result.warning
            ? { type: "warning", message: result.warning }
            : { type: "success", message: "Announcement created." },
        );
        closeModal();
        router.refresh();
        return;
      }

      if (modal?.mode === "edit" && modal.announcementId) {
        const result = await updateAnnouncementAction(modal.announcementId, input);
        if (!result.ok) {
          setFormError(result.message);
          setBanner({ type: "error", message: result.message });
          return;
        }

        if (result.announcements) {
          setAnnouncements(result.announcements);
        }

        setBanner(
          result.warning
            ? { type: "warning", message: result.warning }
            : { type: "success", message: "Announcement updated." },
        );
        closeModal();
        router.refresh();
      }
    });
  }, [closeModal, form, modal, router, validateForm]);

  const confirmDelete = useCallback(() => {
    if (!modal || modal.mode !== "delete") return;
    const { announcement } = modal;

    startTransition(async () => {
      const result = await deleteAnnouncementAction(announcement.id);
      if (!result.ok) {
        setBanner({ type: "error", message: result.message });
        return;
      }

      if (result.announcements) {
        setAnnouncements(result.announcements);
      }

      setBanner(
        result.warning
          ? { type: "warning", message: result.warning }
          : { type: "success", message: "Announcement deleted." },
      );
      closeModal();
      router.refresh();
    });
  }, [closeModal, modal, router]);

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
            Notices
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
            Announcements
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Publish and maintain Training Unit updates shown to students.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center rounded-xl bg-portal-green px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#003d22]"
        >
          Add announcement
        </button>
      </div>

      {announcements.length === 0 && !fetchError ? (
        <div className="rounded-2xl border border-dashed border-slate-200/90 bg-white p-10 text-center shadow-[0_12px_40px_rgba(0,77,38,0.06)]">
          <p className="text-base font-semibold text-slate-800">
            No announcements yet
          </p>
          <p className="mt-2 text-sm text-slate-600">
            Create your first announcement to inform students.
          </p>
        </div>
      ) : null}

      {announcements.length > 0 ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_12px_40px_rgba(0,77,38,0.06)]">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200/90 text-left text-sm">
              <thead className="bg-[#f8fafc] text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
                <tr>
                  <th className="px-4 py-3 sm:px-5">Title</th>
                  <th className="hidden px-4 py-3 lg:table-cell sm:px-5">
                    Content
                  </th>
                  <th className="px-4 py-3 sm:px-5">Priority</th>
                  <th className="px-4 py-3 sm:px-5">Created</th>
                  <th className="px-4 py-3 text-right sm:px-5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {announcements.map((announcement) => (
                  <tr key={announcement.id} className="align-top hover:bg-slate-50/80">
                    <td className="max-w-[240px] px-4 py-3 font-semibold text-slate-900 sm:px-5">
                      {announcement.title}
                    </td>
                    <td className="hidden max-w-md px-4 py-3 text-slate-600 lg:table-cell sm:px-5">
                      <span className="line-clamp-2">{announcement.summary}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-700 sm:px-5">
                      {announcement.important ? "Important" : "Standard"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600 sm:px-5">
                      {formatDate(announcement.publishedAt)}
                    </td>
                    <td className="px-4 py-3 text-right sm:px-5">
                      <div className="flex flex-wrap justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(announcement)}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-portal-green/40 hover:text-portal-green"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => openDelete(announcement)}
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

      {isPending ? (
        <p className="text-center text-sm font-medium text-slate-500">
          Working...
        </p>
      ) : null}

      {modal?.mode === "create" || modal?.mode === "edit" ? (
        <AdminModal
          title={modal.mode === "create" ? "New announcement" : "Edit announcement"}
          description={
            modal.mode === "create"
              ? "Add a notice for students."
              : "Update this notice and save changes."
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
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Title
              </span>
              <input
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none ring-portal-green/20 focus:ring-2"
                value={form.title}
                onChange={(e) => handleFormField("title", e.target.value)}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Content
              </span>
              <textarea
                rows={7}
                className="w-full resize-y rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none ring-portal-green/20 focus:ring-2"
                value={form.content}
                onChange={(e) => handleFormField("content", e.target.value)}
              />
            </label>

            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200/80 bg-[#f8fafc] px-3 py-2.5">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-slate-300 text-portal-green focus:ring-portal-green"
                checked={form.isImportant}
                onChange={(e) => handleFormField("isImportant", e.target.checked)}
              />
              <span className="text-sm font-medium text-slate-800">
                Mark as important
              </span>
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
          title="Delete announcement?"
          description={`This will permanently remove "${modal.announcement.title}". This action cannot be undone.`}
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

