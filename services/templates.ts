import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { createTemplate } from "./templates.service";
export {
  createTemplate,
  deleteTemplate,
  getAllTemplates,
  getTemplateById,
  listTemplatesForAdmin,
  uploadTemplateFileForAdmin,
  updateTemplate,
} from "./templates.service";

export type TemplateStorageBucket = "resources" | "templates";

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

  const bucket = options?.bucket ?? "resources";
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

export async function saveTemplateFileMetadata(payload: Parameters<typeof createTemplate>[0]) {
  return createTemplate(payload);
}
