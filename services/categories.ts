import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Category } from "@/lib/types/entities";

const isDev = process.env.NODE_ENV === "development";

function logCategoriesError(context: string, error: unknown) {
  if (!isDev) return;
  if (
    error &&
    typeof error === "object" &&
    "message" in error &&
    "code" in error
  ) {
    const e = error as {
      message: string;
      code?: string;
      details?: string;
      hint?: string;
    };
    console.error(`[categories] ${context}`, {
      message: e.message,
      code: e.code,
      details: e.details,
      hint: e.hint,
    });
  } else {
    console.error(`[categories] ${context}`, error);
  }
}

export async function getAllCategories(): Promise<Category[]> {
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    logCategoriesError("getAllCategories", new Error("Supabase not configured"));
    return [];
  }

  const { data, error } = await supabase
    .from("categories")
    .select("id, name, description")
    .order("name", { ascending: true });

  if (error) {
    logCategoriesError("getAllCategories query failed", error);
    return [];
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
  }));
}

export async function getCategoryById(id: string): Promise<Category | null> {
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    return null;
  }

  const { data, error } = await supabase
    .from("categories")
    .select("id, name, description")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    logCategoriesError("getCategoryById", error);
    return null;
  }

  if (!data) {
    return null;
  }

  return {
    id: data.id,
    name: data.name,
    description: data.description,
  };
}
