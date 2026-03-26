"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, useTransition } from "react";
import { AdminModal } from "@/components/admin/admin-modal";
import type { Profile, UserRole } from "@/lib/types/entities";
import {
  createProfileUserAdminAction,
  updateProfileAdminAction,
} from "./actions";

type AdminProfilesClientProps = {
  initialProfiles: Profile[];
  fetchError: string | null;
};

type FormState = {
  fullName: string;
  email: string;
  password: string;
  role: UserRole;
};

const emptyForm: FormState = {
  fullName: "",
  email: "",
  password: "",
  role: "student",
};

function profileToForm(profile: Profile): FormState {
  return {
    fullName: profile.fullName ?? "",
    email: profile.email ?? "",
    password: "",
    role: profile.role,
  };
}

export function AdminProfilesClient({
  initialProfiles,
  fetchError,
}: AdminProfilesClientProps) {
  const router = useRouter();
  const [profiles, setProfiles] = useState(initialProfiles);
  const [banner, setBanner] = useState<{
    type: "success" | "error" | "warning";
    message: string;
  } | null>(fetchError ? { type: "error", message: fetchError } : null);
  const [modal, setModal] = useState<
    | { mode: "create" }
    | { mode: "edit"; profileId: string }
    | null
  >(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [showCreatePassword, setShowCreatePassword] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setProfiles(initialProfiles);
  }, [initialProfiles]);

  const closeModal = useCallback(() => {
    setModal(null);
    setFormError(null);
    setShowCreatePassword(false);
  }, []);

  const openCreate = useCallback(() => {
    setForm(emptyForm);
    setFormError(null);
    setShowCreatePassword(false);
    setModal({ mode: "create" });
  }, []);

  const openEdit = useCallback((profile: Profile) => {
    setForm(profileToForm(profile));
    setFormError(null);
    setModal({ mode: "edit", profileId: profile.id });
  }, []);

  const submitForm = useCallback(() => {
    if (!modal) return;
    if (modal.mode === "create" && !form.fullName.trim()) {
      setFormError("Full name is required.");
      return;
    }
    if (!form.email.trim()) {
      setFormError("Email is required.");
      return;
    }
    if (modal.mode === "create" && !form.password.trim()) {
      setFormError("Password is required.");
      return;
    }
    if (modal.mode === "create" && form.password.trim().length < 6) {
      setFormError("Password must be at least 6 characters.");
      return;
    }

    startTransition(async () => {
      const result =
        modal.mode === "create"
          ? await createProfileUserAdminAction({
              fullName: form.fullName.trim(),
              email: form.email.trim(),
              password: form.password.trim(),
              role: form.role,
            })
          : await updateProfileAdminAction(modal.profileId, {
              fullName: form.fullName.trim(),
              email: form.email.trim(),
              role: form.role,
            });
      if (!result.ok) {
        setFormError(result.message);
        setBanner({ type: "error", message: result.message });
        return;
      }

      if (result.profiles) {
        setProfiles(result.profiles);
      }
      setBanner(
        result.warning
          ? { type: "warning", message: result.warning }
          : {
              type: "success",
              message:
                modal.mode === "create" ? "User created." : "Profile updated.",
            },
      );
      closeModal();
      router.refresh();
    });
  }, [closeModal, form, modal, router]);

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
          Accounts
        </p>
        <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
          Profiles
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          View, create, and update profile name, email, and role.
        </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center rounded-xl bg-portal-green px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#003d22]"
        >
          Add user
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_12px_40px_rgba(0,77,38,0.06)]">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200/90 text-left text-sm">
            <thead className="bg-[#f8fafc] text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
              <tr>
                <th className="px-4 py-3 sm:px-5">Full Name</th>
                <th className="px-4 py-3 sm:px-5">Email</th>
                <th className="px-4 py-3 sm:px-5">Role</th>
                <th className="hidden px-4 py-3 lg:table-cell sm:px-5">Created</th>
                <th className="px-4 py-3 text-right sm:px-5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {profiles.map((profile) => (
                <tr key={profile.id} className="align-top hover:bg-slate-50/80">
                  <td className="px-4 py-3 font-semibold text-slate-900 sm:px-5">
                    {profile.fullName || "—"}
                  </td>
                  <td className="px-4 py-3 text-slate-700 sm:px-5">
                    {profile.email || "—"}
                  </td>
                  <td className="px-4 py-3 text-slate-700 sm:px-5">
                    {profile.role}
                  </td>
                  <td className="hidden px-4 py-3 text-slate-700 lg:table-cell sm:px-5">
                    {profile.createdAt
                      ? new Date(profile.createdAt).toLocaleDateString()
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-right sm:px-5">
                    <button
                      type="button"
                      onClick={() => openEdit(profile)}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-portal-green/40 hover:text-portal-green"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
              {profiles.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-sm text-slate-600">
                    No profiles found.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>

      {modal ? (
        <AdminModal
          title={modal.mode === "create" ? "Add user" : "Edit profile"}
          description={
            modal.mode === "create"
              ? "Create a new auth user and profile row in the live database."
              : "Update profile fields in the live database."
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
                Full Name
              </span>
              <input
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none ring-portal-green/20 focus:ring-2"
                value={form.fullName}
                onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
              />
            </label>

            {modal.mode === "create" ? (
              <label className="relative block space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  Password
                </span>
                <input
                  type={showCreatePassword ? "text" : "password"}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 pr-16 text-sm outline-none ring-portal-green/20 focus:ring-2"
                  value={form.password}
                  onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                />
                <button
                  type="button"
                  onClick={() => setShowCreatePassword((v) => !v)}
                  disabled={isPending}
                  className="absolute right-2 top-[2.2rem] rounded-md px-2 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-60"
                  aria-label={showCreatePassword ? "Hide password" : "Show password"}
                >
                  {showCreatePassword ? "Hide" : "Show"}
                </button>
              </label>
            ) : null}

            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Email
              </span>
              <input
                type="email"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none ring-portal-green/20 focus:ring-2"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Role
              </span>
              <select
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none ring-portal-green/20 focus:ring-2"
                value={form.role}
                onChange={(e) =>
                  setForm((p) => ({ ...p, role: e.target.value as UserRole }))
                }
              >
                <option value="student">student</option>
                <option value="admin">admin</option>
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
    </div>
  );
}

