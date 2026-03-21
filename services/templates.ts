import { templates as mockTemplates } from "@/data/mock-data";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types";
import type { ResourceTemplate } from "@/lib/types/entities";

type TemplateRow = Database["public"]["Tables"]["templates"]["Row"];
type TemplateInsert = Database["public"]["Tables"]["templates"]["Insert"];
type TemplateUpdate = Database["public"]["Tables"]["templates"]["Update"];

export type TemplateStorageBucket = "resources" | "templates";

function mapTemplate(row: TemplateRow): ResourceTemplate {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    description: row.description,
    type: row.type,
    href: row.href,
    actionLabel: row.action_label,
    storagePath: row.storage_path,
  };
}

export async function getAllTemplates() {
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    return mockTemplates;
  }

  const { data, error } = await supabase
    .from("templates")
    .select("*")
    .eq("published", true)
    .order("title");

  if (error || !data) {
    return mockTemplates;
  }

  return data.map(mapTemplate);
}

export async function getTemplateById(id: string) {
  const templates = await getAllTemplates();
  return templates.find((template) => template.id === id) ?? null;
}

export async function createTemplate(payload: TemplateInsert) {
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    return {
      data: null,
      error: new Error("Supabase is not configured. Template creation is unavailable."),
    };
  }

  const table = supabase.from("templates") as any;
  const { data, error } = await table.insert(payload).select().single();

  return {
    data: data ? mapTemplate(data) : null,
    error: error ?? null,
  };
}

export async function updateTemplate(id: string, payload: TemplateUpdate) {
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    return {
      data: null,
      error: new Error("Supabase is not configured. Template updates are unavailable."),
    };
  }

  const table = supabase.from("templates") as any;
  const { data, error } = await table.update(payload).eq("id", id).select().single();

  return {
    data: data ? mapTemplate(data) : null,
    error: error ?? null,
  };
}

export async function deleteTemplate(id: string) {
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    return {
      success: false,
      error: new Error("Supabase is not configured. Template deletion is unavailable."),
    };
  }

  const table = supabase.from("templates") as any;
  const { error } = await table.delete().eq("id", id);
  return { success: !error, error: error ?? null };
}

export async function uploadTemplateFile(
  file: File,
  options?: {
    bucket?: TemplateStorageBucket;
    pathPrefix?: string;
    upsert?: boolean;
  },
) {
  const supabase = createBrowserSupabaseClient();

  if (!supabase) {
    return {
      data: null,
      error: new Error("Supabase is not configured. File upload is unavailable."),
    };
  }

  const bucket = options?.bucket ?? "templates";
  const fileName = `${Date.now()}-${file.name.replace(/\s+/g, "-")}`;
  const storagePath = options?.pathPrefix
    ? `${options.pathPrefix}/${fileName}`
    : fileName;

  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(storagePath, file, { upsert: options?.upsert ?? false });

  return {
    data: data ? { ...data, bucket, storagePath } : null,
    error: error ?? null,
  };
}

export function getTemplatePublicUrl(bucket: TemplateStorageBucket, storagePath: string) {
  const supabase = createBrowserSupabaseClient();

  if (!supabase) {
    return null;
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(storagePath);
  return data.publicUrl;
}

export async function saveTemplateFileMetadata(payload: TemplateInsert) {
  return createTemplate(payload);
}
