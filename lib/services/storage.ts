import { createAdminSupabaseClient, createBrowserSupabaseClient } from "@/lib/supabase";

export const resourceBucket = "resources";

export type ResourceUploadPayload = {
  path: string;
  file: File | Blob;
  contentType?: string;
};

export async function uploadResource(payload: ResourceUploadPayload) {
  const supabase = createAdminSupabaseClient() ?? createBrowserSupabaseClient();

  if (!supabase) {
    return {
      data: null,
      error: {
        message:
          "Supabase storage is not configured yet. This upload helper is ready for later integration.",
      },
    };
  }

  return supabase.storage.from(resourceBucket).upload(payload.path, payload.file, {
    contentType: payload.contentType,
    upsert: true,
  });
}

export async function removeResource(path: string) {
  const supabase = createAdminSupabaseClient() ?? createBrowserSupabaseClient();

  if (!supabase) {
    return {
      data: null,
      error: {
        message:
          "Supabase storage is not configured yet. This delete helper is ready for later integration.",
      },
    };
  }

  return supabase.storage.from(resourceBucket).remove([path]);
}

export function getResourcePublicUrl(path: string) {
  const supabase = createBrowserSupabaseClient();

  if (!supabase) {
    return path;
  }

  return supabase.storage.from(resourceBucket).getPublicUrl(path).data.publicUrl;
}
