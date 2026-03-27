"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, useTransition } from "react";
import { AdminModal } from "@/components/admin/admin-modal";
import type { ResourceSubmissionAdminRow } from "@/services/resource-submissions-admin.service";
import {
  approveResourceSubmissionAction,
  deleteResourceSubmissionAction,
  rejectResourceSubmissionAction,
} from "./actions";

type Props = {
  initialSubmissions: ResourceSubmissionAdminRow[];
  fetchError: string | null;
};

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function statusBadgeClass(status: string) {
  const s = status.toLowerCase();
  if (s === "approved") {
    return "border-emerald-200 bg-emerald-50 text-emerald-900";
  }
  if (s === "rejected") {
    return "border-red-200 bg-red-50 text-red-900";
  }
  return "border-amber-200 bg-amber-50 text-amber-950";
}

export function AdminResourceSubmissionsClient({
  initialSubmissions,
  fetchError,
}: Props) {
  const router = useRouter();
  const [submissions, setSubmissions] = useState(initialSubmissions);
  const [banner, setBanner] = useState<{
    type: "success" | "error" | "warning";
    message: string;
  } | null>(fetchError ? { type: "error", message: fetchError } : null);
  const [deleteTarget, setDeleteTarget] = useState<ResourceSubmissionAdminRow | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setSubmissions(initialSubmissions);
  }, [initialSubmissions]);

  const applyResult = useCallback(
    (
      result: {
        ok: boolean;
        message?: string;
        submissions?: ResourceSubmissionAdminRow[] | null;
        warning?: string;
      },
      successMessage: string,
    ) => {
      if (!result.ok) {
        setBanner({ type: "error", message: result.message ?? "Action failed." });
        return;
      }
      if (result.submissions) {
        setSubmissions(result.submissions);
      }
      router.refresh();
      if (result.warning) {
        setBanner({ type: "warning", message: result.warning });
      } else {
        setBanner({ type: "success", message: successMessage });
      }
    },
    [router],
  );

  const onApprove = useCallback(
    (id: string) => {
      startTransition(async () => {
        const result = await approveResourceSubmissionAction(id);
        applyResult(result, "Approved and published on the Templates page.");
      });
    },
    [applyResult],
  );

  const onReject = useCallback(
    (id: string) => {
      startTransition(async () => {
        const result = await rejectResourceSubmissionAction(id);
        applyResult(result, "Submission rejected.");
      });
    },
    [applyResult],
  );

  const onConfirmDelete = useCallback(() => {
    if (!deleteTarget) return;
    const id = deleteTarget.id;
    startTransition(async () => {
      const result = await deleteResourceSubmissionAction(id);
      setDeleteTarget(null);
      applyResult(result, "Submission deleted.");
    });
  }, [applyResult, deleteTarget]);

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

      <div>
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-green">
          Review queue
        </p>
        <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
          Student resource submissions
        </h2>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">
          Review files suggested by students. Approving publishes the file to the public
          Templates page; reject or delete to keep it out of the catalogue. Deleting a
          submission removes its catalogue entry (if any) and attempts to remove the file
          from storage.
        </p>
      </div>

      {submissions.length === 0 && !fetchError ? (
        <div className="rounded-2xl border border-dashed border-slate-200/90 bg-white p-10 text-center shadow-[0_12px_40px_rgba(0,77,38,0.06)]">
          <p className="text-base font-semibold text-slate-800">No submissions yet</p>
          <p className="mt-2 text-sm text-slate-600">
            When students use Suggest resource, entries will appear here.
          </p>
        </div>
      ) : null}

      {submissions.length > 0 ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_12px_40px_rgba(0,77,38,0.06)]">
          <div className="overflow-x-auto">
            <table className="min-w-[1020px] w-full divide-y divide-slate-200/90 text-left text-sm">
              <thead className="bg-[#f8fafc] text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
                <tr>
                  <th className="px-4 py-3 sm:px-5">Title</th>
                  <th className="hidden px-4 py-3 lg:table-cell lg:max-w-[200px] lg:px-5">
                    Description
                  </th>
                  <th className="px-4 py-3 sm:px-5">File</th>
                  <th className="px-4 py-3 sm:px-5">Type</th>
                  <th className="px-4 py-3 sm:px-5">Submitted by</th>
                  <th className="px-4 py-3 sm:px-5">Status</th>
                  <th className="hidden px-4 py-3 md:table-cell md:px-5">Catalog</th>
                  <th className="px-4 py-3 sm:px-5">Created</th>
                  <th className="px-4 py-3 text-right sm:px-5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {submissions.map((row) => (
                  <tr key={row.id} className="align-top">
                    <td className="px-4 py-4 font-semibold text-slate-900 sm:px-5">
                      {row.title}
                    </td>
                    <td className="hidden max-w-[220px] px-4 py-4 text-slate-600 lg:table-cell lg:px-5">
                      <span className="line-clamp-3">{row.description}</span>
                    </td>
                    <td className="px-4 py-4 sm:px-5">
                      <a
                        href={row.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-portal-green underline decoration-portal-green/30 underline-offset-2 hover:decoration-portal-green"
                      >
                        Open file
                      </a>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-slate-700 sm:px-5">
                      {row.file_type}
                    </td>
                    <td className="min-w-[140px] px-4 py-4 text-slate-700 sm:px-5">
                      <div className="font-medium">
                        {row.submitterName ?? "—"}
                      </div>
                      {row.submitterEmail ? (
                        <div className="mt-0.5 text-xs text-slate-500">{row.submitterEmail}</div>
                      ) : null}
                      {row.submitted_by ? (
                        <div className="mt-1 font-mono text-[10px] text-slate-400">
                          {row.submitted_by}
                        </div>
                      ) : null}
                    </td>
                    <td className="px-4 py-4 sm:px-5">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${statusBadgeClass(row.status)}`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="hidden px-4 py-4 md:table-cell md:px-5">
                      {row.published_template_id ? (
                        <a
                          href="/templates"
                          className="font-medium text-portal-green underline decoration-portal-green/30 underline-offset-2 hover:decoration-portal-green"
                        >
                          On Templates
                        </a>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-slate-600 sm:px-5">
                      {formatDate(row.created_at)}
                    </td>
                    <td className="px-4 py-4 text-right sm:px-5">
                      <div className="flex flex-wrap justify-end gap-2">
                        <button
                          type="button"
                          disabled={isPending || row.status === "approved"}
                          onClick={() => onApprove(row.id)}
                          className="rounded-lg bg-portal-green px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#003d22] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={isPending || row.status === "rejected"}
                          onClick={() => onReject(row.id)}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:border-red-200 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Reject
                        </button>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => setDeleteTarget(row)}
                          className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-900 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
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

      {deleteTarget ? (
        <AdminModal
          title="Delete submission?"
          description="This removes the record and attempts to delete the file from storage. This cannot be undone."
          onClose={() => setDeleteTarget(null)}
        >
          <p className="text-sm text-slate-700">
            <span className="font-semibold">{deleteTarget.title}</span>
          </p>
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={() => setDeleteTarget(null)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={onConfirmDelete}
              className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-700 disabled:opacity-60"
            >
              {isPending ? "Deleting..." : "Delete"}
            </button>
          </div>
        </AdminModal>
      ) : null}
    </div>
  );
}
