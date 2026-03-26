import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { ResourceTemplate } from "@/lib/types/entities";

type TemplateRow = {
  id: string;
  title: string;
  description: string | null;
  file_url: string | null;
  file_type: string | null;
  uploaded_by: string | null;
  created_at: string;
};

type QueryOptions = {
  throwOnError?: boolean;
};

type MutationResult = {
  data: ResourceTemplate | null;
  error: Error | null;
};

type DeleteResult = {
  success: boolean;
  error: Error | null;
};

export type TemplateWriteInput = {
  title: string;
  description: string;
  fileType: string;
  fileUrl: string;
  uploadedBy?: string;
};

export type TemplatesListResult = {
  templates: ResourceTemplate[];
  error: string | null;
};

const IS_DEV = process.env.NODE_ENV === "development";

function toError(error: unknown, fallbackMessage: string) {
  return error instanceof Error ? error : new Error(fallbackMessage);
}

function getSafeHref(fileUrl: string | null) {
  return fileUrl && fileUrl.trim().length > 0 ? fileUrl : "#";
}

function getActionLabel(fileUrl: string | null, fileType: string | null) {
  if (!fileUrl) {
    return "View";
  }

  const normalizedType = fileType?.toLowerCase() ?? "";
  const normalizedUrl = fileUrl.toLowerCase();

  if (normalizedType.includes("pdf") || normalizedUrl.endsWith(".pdf")) {
    return "View";
  }

  return "Download";
}

function mapTemplate(row: TemplateRow): ResourceTemplate {
  const type = row.file_type ?? "FILE";
  const href = getSafeHref(row.file_url ?? null);
  const actionLabel = getActionLabel(row.file_url ?? null, type);

  return {
    id: row.id,
    title: row.title,
    category: "Template",
    description: row.description ?? "No description available.",
    type,
    href,
    actionLabel,
    storagePath: row.file_url ?? null,
  };
}

function mapCreatePayload(input: TemplateWriteInput, uploadedBy: string | null) {
  return {
    title: input.title.trim(),
    description: input.description.trim(),
    file_url: input.fileUrl.trim(),
    file_type: input.fileType.trim(),
    uploaded_by: input.uploadedBy ?? uploadedBy,
  };
}

function mapUpdatePayload(input: TemplateWriteInput) {
  return {
    title: input.title.trim(),
    description: input.description.trim(),
    file_url: input.fileUrl.trim(),
    file_type: input.fileType.trim(),
  };
}

function validateWriteInput(input: TemplateWriteInput): string | null {
  if (!input.title.trim()) return "Title is required.";
  if (!input.description.trim()) return "Description is required.";
  if (!input.fileUrl.trim()) return "File URL is required.";
  if (!input.fileType.trim()) return "File type is required.";
  return null;
}

async function resolveUploadedByOrNull(
  userId: string | null | undefined,
): Promise<string | null> {
  if (!userId) {
    return null;
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return null;
    }

    const { data, error } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", userId)
      .maybeSingle();

    if (error) {
      if (IS_DEV) {
        console.log("[admin-templates-debug] uploaded_by profile lookup error", {
          userId,
          error,
        });
      }
      return null;
    }

    return data?.id ?? null;
  } catch (error) {
    if (IS_DEV) {
      console.log("[admin-templates-debug] uploaded_by profile lookup exception", {
        userId,
        error,
      });
    }
    return null;
  }
}

function sortTemplates(items: ResourceTemplate[]) {
  return [...items].sort((left, right) => left.title.localeCompare(right.title));
}

function handleQueryError(error: unknown, options?: QueryOptions): [] {
  const normalizedError = toError(error, "Templates query failed.");
  console.error("[templates.service] Query failed:", normalizedError);

  if (options?.throwOnError) {
    throw normalizedError;
  }

  return [];
}

export async function getAllTemplates(options?: QueryOptions) {
  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error("Supabase is not configured for templates.");
    }

    const { data, error } = await supabase
      .from("templates")
      .select("id, title, description, file_url, file_type, uploaded_by, created_at")
      .order("title", { ascending: true });
    const rows = (data ?? []) as TemplateRow[];

    if (error) {
      throw error;
    }

    return sortTemplates(rows.map(mapTemplate));
  } catch (error) {
    return handleQueryError(error, options);
  }
}

export async function listTemplatesForAdmin(): Promise<TemplatesListResult> {
  try {
    const templates = await getAllTemplates({ throwOnError: true });
    return { templates, error: null };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load templates.";
    return { templates: [], error: message };
  }
}

export async function getTemplateById(id: string, options?: QueryOptions) {
  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error("Supabase is not configured for templates.");
    }

    const { data, error } = await supabase
      .from("templates")
      .select("id, title, description, file_url, file_type, uploaded_by, created_at")
      .eq("id", id)
      .single();
    const row = data as TemplateRow | null;

    if (error) {
      throw error;
    }

    return row ? mapTemplate(row) : null;
  } catch (error) {
    const normalizedError = toError(error, "Template lookup failed.");
    console.error("[templates.service] Lookup failed:", normalizedError);

    if (options?.throwOnError) {
      throw normalizedError;
    }

    return null;
  }
}

export async function createTemplate(
  payload: TemplateWriteInput,
): Promise<MutationResult> {
  const invalid = validateWriteInput(payload);
  if (invalid) {
    return { data: null, error: new Error(invalid) };
  }

  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error("Supabase is not configured. Template creation is unavailable.");
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();
    const resolvedUploadedBy = await resolveUploadedByOrNull(user?.id);
    const insertPayload = mapCreatePayload(payload, resolvedUploadedBy);
    if (IS_DEV) {
      console.log("[admin-templates-debug] uploaded_by resolved", {
        authUserId: user?.id ?? null,
        uploadedBy: insertPayload.uploaded_by ?? null,
      });
      console.log("[admin-templates-debug] create payload", insertPayload);
    }

    const { data, error } = await supabase
      .from("templates")
      .insert(insertPayload)
      .select("id, title, description, file_url, file_type, uploaded_by, created_at")
      .single();

    if (IS_DEV) {
      console.log("[admin-templates-debug] create raw response", { data, error });
    }

    if (error) {
      throw error;
    }

    return {
      data: data ? mapTemplate(data as TemplateRow) : null,
      error: null,
    };
  } catch (error) {
    const normalizedError = toError(error, "Template creation failed.");
    console.error("[templates.service] Create failed:", normalizedError);

    return {
      data: null,
      error: normalizedError,
    };
  }
}

export async function updateTemplate(
  id: string,
  payload: TemplateWriteInput,
): Promise<MutationResult> {
  const invalid = validateWriteInput(payload);
  if (invalid) {
    return { data: null, error: new Error(invalid) };
  }

  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error("Supabase is not configured. Template updates are unavailable.");
    }

    const updatePayload = mapUpdatePayload(payload);
    if (IS_DEV) {
      console.log("[admin-templates-debug] update uploaded_by behavior", {
        uploadedBy: "not sent on update",
      });
      console.log("[admin-templates-debug] update payload", { id, payload: updatePayload });
    }

    const { data, error } = await supabase
      .from("templates")
      .update(updatePayload)
      .eq("id", id)
      .select("id, title, description, file_url, file_type, uploaded_by, created_at")
      .single();

    if (IS_DEV) {
      console.log("[admin-templates-debug] update raw response", { id, data, error });
    }

    if (error) {
      throw error;
    }

    return {
      data: data ? mapTemplate(data as TemplateRow) : null,
      error: null,
    };
  } catch (error) {
    const normalizedError = toError(error, "Template update failed.");
    console.error("[templates.service] Update failed:", normalizedError);

    return {
      data: null,
      error: normalizedError,
    };
  }
}

export async function deleteTemplate(id: string): Promise<DeleteResult> {
  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error("Supabase is not configured. Template deletion is unavailable.");
    }

    if (IS_DEV) {
      console.log("[admin-templates-debug] delete id", { id });
    }

    const { data, error } = await supabase
      .from("templates")
      .delete()
      .eq("id", id)
      .select("id");

    if (IS_DEV) {
      console.log("[admin-templates-debug] delete raw response", { id, data, error });
    }

    if (error) {
      throw error;
    }

    if (!data?.length) {
      throw new Error("No template row was deleted.");
    }

    return {
      success: true,
      error: null,
    };
  } catch (error) {
    const normalizedError = toError(error, "Template deletion failed.");
    console.error("[templates.service] Delete failed:", normalizedError);

    return {
      success: false,
      error: normalizedError,
    };
  }
}
