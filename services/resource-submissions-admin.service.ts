import "server-only";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createTemplate } from "@/services/templates.service";

const BUCKET = "resources";

export const RESOURCE_SUBMISSION_STATUSES = ["pending", "approved", "rejected"] as const;
export type ResourceSubmissionStatus = (typeof RESOURCE_SUBMISSION_STATUSES)[number];

export type ResourceSubmissionAdminRow = {
  id: string;
  title: string;
  description: string;
  file_url: string;
  file_type: string;
  submitted_by: string | null;
  submitterName: string | null;
  submitterEmail: string | null;
  status: string;
  published_template_id: string | null;
  created_at: string;
};

const IS_DEV = process.env.NODE_ENV === "development";

function toError(error: unknown, fallback: string) {
  if (error instanceof Error) return error;
  const msg = messageFromUnknown(error);
  if (msg) return new Error(msg);
  return new Error(fallback);
}

/** Supabase / PostgREST errors are plain objects; avoid logging `{}` with no detail. */
function messageFromUnknown(error: unknown): string | null {
  if (error == null) return null;
  if (typeof error === "string" && error.trim()) return error;
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "object") {
    const e = error as Record<string, unknown>;
    if (typeof e.message === "string" && e.message.trim()) return e.message;
    if (typeof e.details === "string" && e.details.trim()) return e.details;
    if (typeof e.hint === "string" && e.hint.trim()) return e.hint;
    if (typeof e.code === "string" && e.code.trim()) return `Code ${e.code}`;
  }
  return null;
}

function logListError(error: unknown) {
  if (!IS_DEV) return;
  const msg = messageFromUnknown(error);
  const serialized =
    error && typeof error === "object"
      ? JSON.stringify(error, Object.getOwnPropertyNames(error as object))
      : String(error);
  console.error("[resource-submissions-admin] list:", msg ?? (serialized || "(unknown error)"));
}

/** Public URL → storage object path inside bucket `resources` */
export function storagePathFromResourcePublicUrl(fileUrl: string): string | null {
  const value = fileUrl.trim();
  if (!value) return null;
  if (!/^https?:\/\//i.test(value)) {
    const normalized = value.replace(/^\/+/, "");
    if (normalized.startsWith(`${BUCKET}/`)) return normalized;
    return null;
  }
  try {
    const u = new URL(value);
    const match = u.pathname.match(/\/storage\/v1\/object\/public\/resources\/(.+)$/);
    if (!match?.[1]) return null;
    return decodeURIComponent(match[1]);
  } catch {
    return null;
  }
}

function isValidStatus(value: string): value is ResourceSubmissionStatus {
  return (RESOURCE_SUBMISSION_STATUSES as readonly string[]).includes(value);
}

export async function listResourceSubmissionsForAdmin(): Promise<{
  submissions: ResourceSubmissionAdminRow[];
  error: string | null;
}> {
  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return { submissions: [], error: "Supabase is not configured." };
    }

    // Use `*` so the list works before `published_template_id` migration is applied.
    const { data: rows, error } = await supabase
      .from("resource_submissions")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    const list = (rows ?? []) as Array<{
      id: string;
      title: string;
      description: string;
      file_url: string;
      file_type: string;
      submitted_by: string | null;
      status: string;
      published_template_id?: string | null;
      created_at: string;
    }>;

    const ids = [...new Set(list.map((r) => r.submitted_by).filter(Boolean))] as string[];
    let profileMap = new Map<
      string,
      { full_name: string | null; email: string | null }
    >();

    if (ids.length > 0) {
      const { data: profiles, error: profileError } = await supabase
        .from("profiles")
        .select("id, full_name, email")
        .in("id", ids);

      if (profileError && IS_DEV) {
        console.warn("[resource-submissions-admin] profiles lookup:", profileError.message);
      }

      profileMap = new Map(
        (profiles ?? []).map((p) => [
          (p as { id: string }).id,
          {
            full_name: (p as { full_name: string | null }).full_name ?? null,
            email: (p as { email: string | null }).email ?? null,
          },
        ]),
      );
    }

    const submissions: ResourceSubmissionAdminRow[] = list.map((row) => {
      const p = row.submitted_by ? profileMap.get(row.submitted_by) : undefined;
      return {
        ...row,
        published_template_id: row.published_template_id ?? null,
        submitterName: p?.full_name ?? null,
        submitterEmail: p?.email ?? null,
      };
    });

    return { submissions, error: null };
  } catch (error) {
    const message = toError(error, "Failed to load resource submissions.").message;
    logListError(error);
    return { submissions: [], error: message };
  }
}

/**
 * Creates a `templates` row from the submission (student attribution via `uploadedBy`),
 * sets status to `approved`, and stores `published_template_id`. Idempotent if already linked.
 */
export async function approveSubmissionAndPublishToTemplates(
  id: string,
): Promise<{ error: Error | null }> {
  const submissionId = id.trim();
  if (!submissionId) return { error: new Error("Submission id is required.") };

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return { error: new Error("Supabase is not configured.") };
    }

    const { data: row, error: fetchError } = await supabase
      .from("resource_submissions")
      .select("*")
      .eq("id", submissionId)
      .maybeSingle();

    if (fetchError) throw fetchError;
    if (!row) {
      return { error: new Error("Submission not found.") };
    }

    const r = row as {
      title: string;
      description: string;
      file_url: string;
      file_type: string;
      submitted_by: string | null;
      published_template_id?: string | null;
    };

    if (r.published_template_id) {
      const { error: syncErr } = await supabase
        .from("resource_submissions")
        .update({ status: "approved" })
        .eq("id", submissionId);
      if (syncErr) throw syncErr;
      return { error: null };
    }

    const { data: created, error: createErr } = await createTemplate({
      title: r.title,
      description: r.description,
      fileUrl: r.file_url,
      fileType: r.file_type,
      ...(r.submitted_by ? { uploadedBy: r.submitted_by } : {}),
    });

    if (createErr || !created?.id) {
      return { error: createErr ?? new Error("Template was not created.") };
    }

    const templateId = created.id;

    const { error: updateErr } = await supabase
      .from("resource_submissions")
      .update({ status: "approved", published_template_id: templateId })
      .eq("id", submissionId);

    if (updateErr) {
      await supabase.from("templates").delete().eq("id", templateId);
      throw updateErr;
    }

    return { error: null };
  } catch (error) {
    return { error: toError(error, "Could not approve and publish submission.") };
  }
}

export async function updateResourceSubmissionStatus(
  id: string,
  status: ResourceSubmissionStatus,
): Promise<{ error: Error | null }> {
  if (!id.trim()) return { error: new Error("Submission id is required.") };
  if (!isValidStatus(status)) {
    return { error: new Error(`Invalid status. Use: ${RESOURCE_SUBMISSION_STATUSES.join(", ")}.`) };
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return { error: new Error("Supabase is not configured.") };
    }

    const { error } = await supabase
      .from("resource_submissions")
      .update({ status })
      .eq("id", id.trim());

    if (error) throw error;
    return { error: null };
  } catch (error) {
    return { error: toError(error, "Could not update status.") };
  }
}

export async function deleteResourceSubmission(id: string): Promise<{ error: Error | null }> {
  const submissionId = id.trim();
  if (!submissionId) return { error: new Error("Submission id is required.") };

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return { error: new Error("Supabase is not configured.") };
    }

    const { data: row, error: fetchError } = await supabase
      .from("resource_submissions")
      .select("*")
      .eq("id", submissionId)
      .maybeSingle();

    if (fetchError) throw fetchError;

    const publishedTemplateId =
      (row as { published_template_id?: string | null } | null)?.published_template_id ?? null;
    const fileUrl = (row as { file_url?: string } | null)?.file_url ?? "";
    const storagePath = storagePathFromResourcePublicUrl(fileUrl);

    if (publishedTemplateId) {
      const { error: templateDeleteError } = await supabase
        .from("templates")
        .delete()
        .eq("id", publishedTemplateId);
      if (templateDeleteError) throw templateDeleteError;
    }

    const { error: deleteError } = await supabase
      .from("resource_submissions")
      .delete()
      .eq("id", submissionId);

    if (deleteError) throw deleteError;

    if (storagePath) {
      const admin = createSupabaseAdminClient();
      if (admin) {
        const { error: storageError } = await admin.storage.from(BUCKET).remove([storagePath]);
        if (storageError && IS_DEV) {
          console.warn("[resource-submissions-admin] storage remove:", storageError.message);
        }
      }
    }

    return { error: null };
  } catch (error) {
    return { error: toError(error, "Could not delete submission.") };
  }
}
