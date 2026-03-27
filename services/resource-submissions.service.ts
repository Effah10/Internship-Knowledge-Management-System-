import "server-only";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const BUCKET = "resources";

function sanitizeFileName(name: string) {
  const raw = (name || "file").replace(/[^\w.\-]+/g, "-");
  return raw.length > 0 ? raw : "file";
}

function inferMimeOrExtension(fileName: string) {
  const index = fileName.lastIndexOf(".");
  if (index === -1 || index === fileName.length - 1) return "";
  return fileName.slice(index + 1).toLowerCase();
}

export type StudentSuggestionUploadResult = {
  storagePath: string;
  publicUrl: string;
  fileType: string;
};

/**
 * Uploads a student suggestion file to the public `resources` bucket under
 * `student-submissions/{userId}/…`. Uses the service role client (same pattern
 * as admin template uploads) so uploads work without relying on student storage RLS.
 */
export async function uploadStudentSuggestionFile(
  userId: string,
  file: File,
): Promise<{ data: StudentSuggestionUploadResult | null; error: Error | null }> {
  const admin = createSupabaseAdminClient();
  if (!admin) {
    return {
      data: null,
      error: new Error(
        "Supabase service role is not configured. File upload is unavailable.",
      ),
    };
  }

  const fileName = sanitizeFileName(file.name);
  const storagePath = `student-submissions/${userId}/${Date.now()}-${fileName}`;

  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const { data, error } = await admin.storage.from(BUCKET).upload(storagePath, bytes, {
      upsert: true,
      contentType: file.type || undefined,
    });

    if (error || !data?.path) {
      throw error ?? new Error("Upload did not return a storage path.");
    }

    const { data: publicData } = admin.storage.from(BUCKET).getPublicUrl(data.path);
    const ext = inferMimeOrExtension(file.name);
    const fileType =
      file.type?.trim() || (ext ? `.${ext}` : "") || "application/octet-stream";

    return {
      data: {
        storagePath: data.path,
        publicUrl: publicData.publicUrl,
        fileType,
      },
      error: null,
    };
  } catch (error) {
    const err = error instanceof Error ? error : new Error("File upload failed.");
    return { data: null, error: err };
  }
}

export async function removeStudentSuggestionFile(storagePath: string): Promise<void> {
  const admin = createSupabaseAdminClient();
  if (!admin) return;
  await admin.storage.from(BUCKET).remove([storagePath]);
}

export type StudentResourceSubmissionSummary = {
  id: string;
  title: string;
  status: string;
  file_type: string;
  created_at: string;
};

const IS_DEV = process.env.NODE_ENV === "development";

/**
 * Pending / past suggestions for the signed-in student (review queue, not the public templates table).
 */
export async function listResourceSubmissionsForStudent(
  userId: string,
): Promise<StudentResourceSubmissionSummary[]> {
  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("resource_submissions")
      .select("id, title, status, file_type, created_at")
      .eq("submitted_by", userId)
      .order("created_at", { ascending: false });

    if (error) {
      if (IS_DEV) {
        console.warn("[resource-submissions] list for student failed:", error.message);
      }
      return [];
    }

    return (data ?? []) as StudentResourceSubmissionSummary[];
  } catch {
    return [];
  }
}

export async function insertResourceSubmission(input: {
  title: string;
  description: string;
  file_url: string;
  file_type: string;
  submitted_by: string;
  status: "pending";
}): Promise<{ data: { id: string } | null; error: Error | null }> {
  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return { data: null, error: new Error("Supabase is not configured.") };
    }

    const { data, error } = await supabase
      .from("resource_submissions")
      .insert({
        title: input.title,
        description: input.description,
        file_url: input.file_url,
        file_type: input.file_type,
        submitted_by: input.submitted_by,
        status: input.status,
      })
      .select("id")
      .single();

    if (error) throw error;
    return { data: data ? { id: (data as { id: string }).id } : null, error: null };
  } catch (error) {
    const err = error instanceof Error ? error : new Error("Could not save submission.");
    return { data: null, error: err };
  }
}
