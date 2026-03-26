"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, useTransition } from "react";
import { AdminModal } from "@/components/admin/admin-modal";
import type { Category } from "@/lib/types/entities";
import {
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
} from "./actions";

type AdminCategoriesClientProps = {
  initialCategories: Category[];
  fetchError: string | null;
};

type FormState = {
  id: string;
  name: string;
  description: string;
};

const emptyForm: FormState = {
  id: "",
  name: "",
  description: "",
};

function categoryToForm(category: Category): FormState {
  return {
    id: category.id,
    name: category.name,
    description: category.description,
  };
}

export function AdminCategoriesClient({
  initialCategories,
  fetchError,
}: AdminCategoriesClientProps) {
  const router = useRouter();
  const [categories, setCategories] = useState(initialCategories);
  const [banner, setBanner] = useState<{
    type: "success" | "error" | "warning";
    message: string;
  } | null>(fetchError ? { type: "error", message: fetchError } : null);
  const [modal, setModal] = useState<
    | { mode: "create" | "edit"; categoryId?: string }
    | { mode: "delete"; category: Category }
    | null
  >(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setCategories(initialCategories);
  }, [initialCategories]);

  const closeModal = useCallback(() => {
    setModal(null);
    setFormError(null);
  }, []);

  const openCreate = useCallback(() => {
    setForm(emptyForm);
    setFormError(null);
    setModal({ mode: "create" });
  }, []);

  const openEdit = useCallback((category: Category) => {
    setForm(categoryToForm(category));
    setFormError(null);
    setModal({ mode: "edit", categoryId: category.id });
  }, []);

  const openDelete = useCallback((category: Category) => {
    setModal({ mode: "delete", category });
  }, []);

  const validateForm = useCallback(() => {
    if (!form.id.trim()) return "Category id is required.";
    if (!form.name.trim()) return "Category name is required.";
    if (!form.description.trim()) return "Category description is required.";
    return null;
  }, [form]);

  const submitForm = useCallback(() => {
    const err = validateForm();
    if (err) {
      setFormError(err);
      return;
    }

    startTransition(async () => {
      if (modal?.mode === "create") {
        const result = await createCategoryAction({
          id: form.id.trim(),
          name: form.name.trim(),
          description: form.description.trim(),
        });
        if (!result.ok) {
          setFormError(result.message);
          setBanner({ type: "error", message: result.message });
          return;
        }
        if (result.categories) {
          setCategories(result.categories);
        }
        setBanner(
          result.warning
            ? { type: "warning", message: result.warning }
            : { type: "success", message: "Category created." },
        );
        closeModal();
        router.refresh();
        return;
      }

      if (modal?.mode === "edit" && modal.categoryId) {
        const result = await updateCategoryAction(modal.categoryId, {
          name: form.name.trim(),
          description: form.description.trim(),
        });
        if (!result.ok) {
          setFormError(result.message);
          setBanner({ type: "error", message: result.message });
          return;
        }
        if (result.categories) {
          setCategories(result.categories);
        }
        setBanner(
          result.warning
            ? { type: "warning", message: result.warning }
            : { type: "success", message: "Category updated." },
        );
        closeModal();
        router.refresh();
      }
    });
  }, [closeModal, form, modal, router, validateForm]);

  const confirmDelete = useCallback(() => {
    if (!modal || modal.mode !== "delete") return;
    startTransition(async () => {
      const result = await deleteCategoryAction(modal.category.id);
      if (!result.ok) {
        setBanner({ type: "error", message: result.message });
        return;
      }
      if (result.categories) {
        setCategories(result.categories);
      }
      setBanner(
        result.warning
          ? { type: "warning", message: result.warning }
          : { type: "success", message: "Category deleted." },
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
            Knowledge Taxonomy
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
            Categories
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Manage category ids, names, and descriptions from the live database.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center rounded-xl bg-portal-green px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#003d22]"
        >
          Add category
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_12px_40px_rgba(0,77,38,0.06)]">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200/90 text-left text-sm">
            <thead className="bg-[#f8fafc] text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
              <tr>
                <th className="px-4 py-3 sm:px-5">ID</th>
                <th className="px-4 py-3 sm:px-5">Name</th>
                <th className="hidden px-4 py-3 lg:table-cell sm:px-5">Description</th>
                <th className="hidden px-4 py-3 xl:table-cell sm:px-5">Created</th>
                <th className="px-4 py-3 text-right sm:px-5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {categories.map((category) => (
                <tr key={category.id} className="align-top hover:bg-slate-50/80">
                  <td className="px-4 py-3 font-mono text-xs text-slate-700 sm:px-5">
                    {category.id}
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-900 sm:px-5">
                    {category.name}
                  </td>
                  <td className="hidden max-w-[520px] px-4 py-3 text-slate-700 lg:table-cell sm:px-5">
                    {category.description}
                  </td>
                  <td className="hidden px-4 py-3 text-slate-700 xl:table-cell sm:px-5">
                    {category.createdAt
                      ? new Date(category.createdAt).toLocaleDateString()
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-right sm:px-5">
                    <div className="flex flex-wrap justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(category)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-portal-green/40 hover:text-portal-green"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => openDelete(category)}
                        className="rounded-lg border border-red-200/80 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {categories.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-sm text-slate-600">
                    No categories found.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>

      {modal?.mode === "create" || modal?.mode === "edit" ? (
        <AdminModal
          title={modal.mode === "create" ? "New category" : "Edit category"}
          description="Manage category metadata in the live database."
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
                Category ID
              </span>
              <input
                disabled={modal.mode === "edit"}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none ring-portal-green/20 focus:ring-2 disabled:bg-slate-100"
                value={form.id}
                onChange={(e) => setForm((p) => ({ ...p, id: e.target.value }))}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Name
              </span>
              <input
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none ring-portal-green/20 focus:ring-2"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Description
              </span>
              <textarea
                rows={4}
                className="w-full resize-y rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none ring-portal-green/20 focus:ring-2"
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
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
          title="Delete category?"
          description={`This will permanently remove "${modal.category.name}". This action cannot be undone.`}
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

