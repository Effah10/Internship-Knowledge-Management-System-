"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, useTransition } from "react";
import { AdminModal } from "@/components/admin/admin-modal";
import type { ResourceTemplate } from "@/lib/types/entities";
import {
  createTemplateAction,
  deleteTemplateAction,
  updateTemplateAction,
} from "./actions";

type AdminTemplatesClientProps = {
  initialTemplates: ResourceTemplate[];
  fetchError: string | null;
};

type FormState = {
  title: string;
  description: string;
  fileUrl: string;
  fileType: string;
};

const emptyForm: FormState = {
  title: "",
  description: "",
  fileUrl: "",
  fileType: "pdf",
};

function templateToForm(template: ResourceTemplate): FormState {
  return {
    title: template.title,
    description: template.description,
    fileUrl: template.href === "#" ? "" : template.href,
    fileType: template.type,
  };
}

export function AdminTemplatesClient({
  initialTemplates,
  fetchError,
}: AdminTemplatesClientProps) {
  const router = useRouter();
  const [templates, setTemplates] = useState(initialTemplates);
  const [banner, setBanner] = useState<{
    type: "success" | "error" | "warning";
    message: string;
  } | null>(fetchError ? { type: "error", message: fetchError } : null);
  const [modal, setModal] = useState<
    | { mode: "create" | "edit"; templateId?: string }
    | { mode: "delete"; template: ResourceTemplate }
    | null
  >(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setTemplates(initialTemplates);
  }, [initialTemplates]);

  const closeModal = useCallback(() => {
    setModal(null);
    setFormError(null);
  }, []);

  const openCreate = useCallback(() => {
    setForm(emptyForm);
    setFormError(null);
    setModal({ mode: "create" });
  }, []);

  const openEdit = useCallback((template: ResourceTemplate) => {
    setForm(templateToForm(template));
    setFormError(null);
    setModal({ mode: "edit", templateId: template.id });
  }, []);

  const openDelete = useCallback((template: ResourceTemplate) => {
    setModal({ mode: "delete", template });
  }, []);

  const validateForm = useCallback(() => {
    if (!form.title.trim()) return "Title is required.";
    if (!form.description.trim()) return "Description is required.";
    if (!form.fileUrl.trim()) return "File URL is required.";
    if (!form.fileType.trim()) return "File type is required.";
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
      description: form.description.trim(),
      fileUrl: form.fileUrl.trim(),
      fileType: form.fileType.trim(),
    };

    startTransition(async () => {
      if (modal?.mode === "create") {
        const result = await createTemplateAction(input);
        if (!result.ok) {
          setFormError(result.message);
          setBanner({ type: "error", message: result.message });
          return;
        }
        if (result.templates) {
          setTemplates(result.templates);
        }
        setBanner(
          result.warning
            ? { type: "warning", message: result.warning }
            : { type: "success", message: "Template created." },
        );
        closeModal();
        router.refresh();
        return;
      }

      if (modal?.mode === "edit" && modal.templateId) {
        const result = await updateTemplateAction(modal.templateId, input);
        if (!result.ok) {
          setFormError(result.message);
          setBanner({ type: "error", message: result.message });
          return;
        }
        if (result.templates) {
          setTemplates(result.templates);
        }
        setBanner(
          result.warning
            ? { type: "warning", message: result.warning }
            : { type: "success", message: "Template updated." },
        );
        closeModal();
        router.refresh();
      }
    });
  }, [closeModal, form, modal, router, validateForm]);

  const confirmDelete = useCallback(() => {
    if (!modal || modal.mode !== "delete") return;
    startTransition(async () => {
      const result = await deleteTemplateAction(modal.template.id);
      if (!result.ok) {
        setBanner({ type: "error", message: result.message });
        return;
      }
      if (result.templates) {
        setTemplates(result.templates);
      }
      setBanner(
        result.warning
          ? { type: "warning", message: result.warning }
          : { type: "success", message: "Template deleted." },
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
            Resource Library
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
            Templates
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Manage template metadata from the live database.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center rounded-xl bg-portal-green px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#003d22]"
        >
          Add template
        </button>
      </div>

      {templates.length === 0 && !fetchError ? (
        <div className="rounded-2xl border border-dashed border-slate-200/90 bg-white p-10 text-center shadow-[0_12px_40px_rgba(0,77,38,0.06)]">
          <p className="text-base font-semibold text-slate-800">No templates yet</p>
          <p className="mt-2 text-sm text-slate-600">
            Add your first template record.
          </p>
        </div>
      ) : null}

      {templates.length > 0 ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_12px_40px_rgba(0,77,38,0.06)]">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200/90 text-left text-sm">
              <thead className="bg-[#f8fafc] text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
                <tr>
                  <th className="px-4 py-3 sm:px-5">Title</th>
                  <th className="hidden px-4 py-3 lg:table-cell sm:px-5">File Type</th>
                  <th className="hidden px-4 py-3 xl:table-cell sm:px-5">File URL</th>
                  <th className="px-4 py-3 text-right sm:px-5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {templates.map((template) => (
                  <tr key={template.id} className="align-top hover:bg-slate-50/80">
                    <td className="px-4 py-3 font-semibold text-slate-900 sm:px-5">
                      {template.title}
                    </td>
                    <td className="hidden px-4 py-3 text-slate-700 lg:table-cell sm:px-5">
                      {template.type}
                    </td>
                    <td className="hidden max-w-[320px] truncate px-4 py-3 text-slate-700 xl:table-cell sm:px-5">
                      {template.href}
                    </td>
                    <td className="px-4 py-3 text-right sm:px-5">
                      <div className="flex flex-wrap justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(template)}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-portal-green/40 hover:text-portal-green"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => openDelete(template)}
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
          title={modal.mode === "create" ? "New template" : "Edit template"}
          description={
            modal.mode === "create"
              ? "Add a template metadata record."
              : "Update template metadata."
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
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">Title</span>
              <input
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none ring-portal-green/20 focus:ring-2"
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">Description</span>
              <textarea
                rows={4}
                className="w-full resize-y rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none ring-portal-green/20 focus:ring-2"
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">File URL</span>
              <input
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none ring-portal-green/20 focus:ring-2"
                value={form.fileUrl}
                onChange={(e) => setForm((p) => ({ ...p, fileUrl: e.target.value }))}
                placeholder="https://..."
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">File Type</span>
              <input
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none ring-portal-green/20 focus:ring-2"
                value={form.fileType}
                onChange={(e) => setForm((p) => ({ ...p, fileType: e.target.value }))}
                placeholder="pdf, docx, xlsx..."
              />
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
          title="Delete template?"
          description={`This will permanently remove "${modal.template.title}". This action cannot be undone.`}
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

