"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, useTransition } from "react";
import { AdminModal } from "@/components/admin/admin-modal";
import type { Company } from "@/lib/types/entities";
import {
  createCompanyAction,
  deleteCompanyAction,
  updateCompanyAction,
} from "./actions";

type AdminCompaniesClientProps = {
  initialCompanies: Company[];
  fetchError: string | null;
};

type FormState = {
  name: string;
  industry: string;
  location: string;
  contactInfo: string;
  notes: string;
  previousAcceptance: boolean;
};

const emptyForm: FormState = {
  name: "",
  industry: "",
  location: "",
  contactInfo: "",
  notes: "",
  previousAcceptance: false,
};

function companyToForm(company: Company): FormState {
  const normalized = company.previousInternshipAcceptance.toLowerCase();
  return {
    name: company.name,
    industry: company.industry,
    location: company.location,
    contactInfo: company.contactInfo ?? "",
    notes: company.notes,
    previousAcceptance: normalized === "yes" || normalized === "true",
  };
}

export function AdminCompaniesClient({
  initialCompanies,
  fetchError,
}: AdminCompaniesClientProps) {
  const router = useRouter();
  const [companies, setCompanies] = useState(initialCompanies);
  const [banner, setBanner] = useState<{
    type: "success" | "error" | "warning";
    message: string;
  } | null>(fetchError ? { type: "error", message: fetchError } : null);
  const [modal, setModal] = useState<
    | { mode: "create" | "edit"; companyId?: string }
    | { mode: "delete"; company: Company }
    | null
  >(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setCompanies(initialCompanies);
  }, [initialCompanies]);

  const openCreate = useCallback(() => {
    setForm(emptyForm);
    setFormError(null);
    setModal({ mode: "create" });
  }, []);

  const openEdit = useCallback((company: Company) => {
    setForm(companyToForm(company));
    setFormError(null);
    setModal({ mode: "edit", companyId: company.id });
  }, []);

  const openDelete = useCallback((company: Company) => {
    setModal({ mode: "delete", company });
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
    if (!form.name.trim()) return "Company name is required.";
    if (!form.industry.trim()) return "Industry is required.";
    if (!form.location.trim()) return "Location is required.";
    if (!form.contactInfo.trim()) return "Contact info is required.";
    if (!form.notes.trim()) return "Notes is required.";
    return null;
  }, [form]);

  const submitForm = useCallback(() => {
    const err = validateForm();
    if (err) {
      setFormError(err);
      return;
    }

    const input = {
      name: form.name.trim(),
      industry: form.industry.trim(),
      location: form.location.trim(),
      contactInfo: form.contactInfo.trim(),
      notes: form.notes.trim(),
      previousAcceptance: form.previousAcceptance,
    };

    startTransition(async () => {
      if (modal?.mode === "create") {
        const result = await createCompanyAction(input);
        if (!result.ok) {
          setFormError(result.message);
          setBanner({ type: "error", message: result.message });
          return;
        }

        if (result.companies) {
          setCompanies(result.companies);
        }
        setBanner(
          result.warning
            ? { type: "warning", message: result.warning }
            : { type: "success", message: "Company created." },
        );
        closeModal();
        router.refresh();
        return;
      }

      if (modal?.mode === "edit" && modal.companyId) {
        const result = await updateCompanyAction(modal.companyId, input);
        if (!result.ok) {
          setFormError(result.message);
          setBanner({ type: "error", message: result.message });
          return;
        }

        if (result.companies) {
          setCompanies(result.companies);
        }
        setBanner(
          result.warning
            ? { type: "warning", message: result.warning }
            : { type: "success", message: "Company updated." },
        );
        closeModal();
        router.refresh();
      }
    });
  }, [closeModal, form, modal, router, validateForm]);

  const confirmDelete = useCallback(() => {
    if (!modal || modal.mode !== "delete") return;

    startTransition(async () => {
      const result = await deleteCompanyAction(modal.company.id);
      if (!result.ok) {
        setBanner({ type: "error", message: result.message });
        return;
      }

      if (result.companies) {
        setCompanies(result.companies);
      }
      setBanner(
        result.warning
          ? { type: "warning", message: result.warning }
          : { type: "success", message: "Company deleted." },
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
            Directory
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
            Companies
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Manage internship company records from the live database.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center rounded-xl bg-portal-green px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#003d22]"
        >
          Add company
        </button>
      </div>

      {companies.length === 0 && !fetchError ? (
        <div className="rounded-2xl border border-dashed border-slate-200/90 bg-white p-10 text-center shadow-[0_12px_40px_rgba(0,77,38,0.06)]">
          <p className="text-base font-semibold text-slate-800">No companies yet</p>
          <p className="mt-2 text-sm text-slate-600">
            Add your first company record.
          </p>
        </div>
      ) : null}

      {companies.length > 0 ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_12px_40px_rgba(0,77,38,0.06)]">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200/90 text-left text-sm">
              <thead className="bg-[#f8fafc] text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
                <tr>
                  <th className="px-4 py-3 sm:px-5">Name</th>
                  <th className="px-4 py-3 sm:px-5">Industry</th>
                  <th className="px-4 py-3 sm:px-5">Location</th>
                  <th className="hidden px-4 py-3 lg:table-cell sm:px-5">
                    Previous Acceptance
                  </th>
                  <th className="px-4 py-3 text-right sm:px-5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {companies.map((company) => (
                  <tr key={company.id} className="align-top hover:bg-slate-50/80">
                    <td className="px-4 py-3 font-semibold text-slate-900 sm:px-5">
                      {company.name}
                    </td>
                    <td className="px-4 py-3 text-slate-700 sm:px-5">
                      {company.industry}
                    </td>
                    <td className="px-4 py-3 text-slate-700 sm:px-5">
                      {company.location}
                    </td>
                    <td className="hidden px-4 py-3 text-slate-700 lg:table-cell sm:px-5">
                      {company.previousInternshipAcceptance}
                    </td>
                    <td className="px-4 py-3 text-right sm:px-5">
                      <div className="flex flex-wrap justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(company)}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-portal-green/40 hover:text-portal-green"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => openDelete(company)}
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
          title={modal.mode === "create" ? "New company" : "Edit company"}
          description={
            modal.mode === "create"
              ? "Add a company record."
              : "Update company details."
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
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">Name</span>
              <input
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none ring-portal-green/20 focus:ring-2"
                value={form.name}
                onChange={(e) => handleFormField("name", e.target.value)}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">Industry</span>
              <input
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none ring-portal-green/20 focus:ring-2"
                value={form.industry}
                onChange={(e) => handleFormField("industry", e.target.value)}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">Location</span>
              <input
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none ring-portal-green/20 focus:ring-2"
                value={form.location}
                onChange={(e) => handleFormField("location", e.target.value)}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">Contact Info</span>
              <input
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none ring-portal-green/20 focus:ring-2"
                value={form.contactInfo}
                onChange={(e) => handleFormField("contactInfo", e.target.value)}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">Notes</span>
              <textarea
                rows={5}
                className="w-full resize-y rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none ring-portal-green/20 focus:ring-2"
                value={form.notes}
                onChange={(e) => handleFormField("notes", e.target.value)}
              />
            </label>

            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200/80 bg-[#f8fafc] px-3 py-2.5">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-slate-300 text-portal-green focus:ring-portal-green"
                checked={form.previousAcceptance}
                onChange={(e) => handleFormField("previousAcceptance", e.target.checked)}
              />
              <span className="text-sm font-medium text-slate-800">
                Previously accepted interns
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
          title="Delete company?"
          description={`This will permanently remove "${modal.company.name}". This action cannot be undone.`}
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

