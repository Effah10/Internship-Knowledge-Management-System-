import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { ResourceTemplate } from "@/lib/types/entities";

type TemplateRow = {
  id: string;
  title: string;
  industry: string | null;
  description: string | null;
  file_url: string | null;
  file_type: string | null;
  uploaded_by: string | null;
  created_at: string;
  updated_at: string;
  category?: string | null;
  type?: string | null;
  href?: string | null;
  action_label?: string | null;
  storage_path?: string | null;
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

export type TemplateCreateInput = {
  title: string;
  category?: string;
  industry?: string;
  description?: string;
  type?: string;
  fileType?: string;
  href?: string;
  fileUrl?: string;
  uploadedBy?: string;
};

export type TemplateUpdateInput = Partial<TemplateCreateInput>;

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
  const category = row.industry ?? row.category ?? "General Resource";
  const type = row.file_type ?? row.type ?? "FILE";
  const href = getSafeHref(row.file_url ?? row.href ?? row.storage_path ?? null);
  const actionLabel =
    row.action_label ??
    getActionLabel(row.file_url ?? row.href ?? row.storage_path ?? null, type);

  return {
    id: row.id,
    title: row.title,
    category,
    description: row.description ?? "No description available.",
    type,
    href,
    actionLabel,
    storagePath: row.storage_path ?? row.file_url ?? null,
  };
}

function mapCreatePayload(input: TemplateCreateInput) {
  return {
    title: input.title,
    industry: input.industry ?? input.category ?? "General Resource",
    description: input.description ?? "",
    file_url: input.fileUrl ?? input.href ?? null,
    file_type: input.fileType ?? input.type ?? null,
    uploaded_by: input.uploadedBy ?? null,
  };
}

function mapUpdatePayload(input: TemplateUpdateInput) {
  return {
    title: input.title,
    industry: input.industry ?? input.category,
    description: input.description,
    file_url: input.fileUrl ?? input.href,
    file_type: input.fileType ?? input.type,
    uploaded_by: input.uploadedBy,
    updated_at: new Date().toISOString(),
  };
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
      .select("*")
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

export async function getTemplateById(id: string, options?: QueryOptions) {
  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error("Supabase is not configured for templates.");
    }

    const { data, error } = await supabase
      .from("templates")
      .select("*")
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
  payload: TemplateCreateInput,
): Promise<MutationResult> {
  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error("Supabase is not configured. Template creation is unavailable.");
    }

    const table = supabase.from("templates") as any;
    const { data, error } = await table
      .insert(mapCreatePayload(payload))
      .select("*")
      .single();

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
  payload: TemplateUpdateInput,
): Promise<MutationResult> {
  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error("Supabase is not configured. Template updates are unavailable.");
    }

    const table = supabase.from("templates") as any;
    const { data, error } = await table
      .update(mapUpdatePayload(payload))
      .eq("id", id)
      .select("*")
      .single();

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

    const table = supabase.from("templates") as any;
    const { error } = await table.delete().eq("id", id);

    if (error) {
      throw error;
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
