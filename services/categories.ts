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
    console.warn(`[categories] ${context} (handled)`, {
      message: e.message,
      code: e.code,
      details: e.details,
      hint: e.hint,
    });
  } else {
    console.warn(`[categories] ${context} (handled)`, error);
  }
}

export async function getAllCategories(): Promise<Category[]> {
  const { categories } = await listCategoriesForAdmin();
  return categories;
}

export async function getCategoryById(id: string): Promise<Category | null> {
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    return null;
  }

  const { data, error } = await supabase
    .from("categories")
    .select("id, name, description, created_at")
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
    createdAt: data.created_at,
  };
}

type CategoriesListResult = {
  categories: Category[];
  error: string | null;
};

type CategoryMutationResult = {
  data: Category | null;
  error: Error | null;
};

type CategoryDeleteResult = {
  success: boolean;
  error: Error | null;
};

export type CategoryWriteInput = {
  name: string;
  description: string;
};

function toError(error: unknown, fallbackMessage: string) {
  if (error instanceof Error) return error;
  if (
    error &&
    typeof error === "object" &&
    "message" in error &&
    typeof (error as { message: unknown }).message === "string"
  ) {
    return new Error((error as { message: string }).message);
  }
  return new Error(fallbackMessage);
}

function normalizeCategoryError(error: unknown): Error {
  const e = toError(error, "Category operation failed.");
  const msg = e.message.toLowerCase();
  if (msg.includes("row-level security") || msg.includes("permission denied")) {
    return new Error("Permission denied by row-level security for categories.");
  }
  if (msg.includes("duplicate key") || msg.includes("already exists")) {
    return new Error("A category with this id already exists.");
  }
  if (
    msg.includes("violates foreign key") ||
    msg.includes("still referenced") ||
    msg.includes("23503")
  ) {
    return new Error(
      "This category cannot be deleted because it is used by existing articles.",
    );
  }
  return e;
}

function mapCategory(row: {
  id: string;
  name: string;
  description: string;
  created_at: string;
}): Category {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    createdAt: row.created_at,
  };
}

function validateWriteInput(input: CategoryWriteInput): string | null {
  if (!input.name.trim()) return "Category name is required.";
  if (!input.description.trim()) return "Category description is required.";
  return null;
}

function deriveCategoryId(name: string) {
  const normalized = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return normalized || `category-${Date.now()}`;
}

export async function listCategoriesForAdmin(): Promise<CategoriesListResult> {
  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) throw new Error("Supabase is not configured for categories.");

    const { data, error } = await supabase
      .from("categories")
      .select("id, name, description, created_at")
      .order("name", { ascending: true });

    if (error) throw error;
    return {
      categories: (data ?? []).map((row) =>
        mapCategory(
          row as {
            id: string;
            name: string;
            description: string;
            created_at: string;
          },
        ),
      ),
      error: null,
    };
  } catch (error) {
    logCategoriesError("listCategoriesForAdmin", error);
    return {
      categories: [],
      error: toError(error, "Failed to load categories.").message,
    };
  }
}

export async function createCategory(
  input: CategoryWriteInput,
): Promise<CategoryMutationResult> {
  const invalid = validateWriteInput(input);
  if (invalid) return { data: null, error: new Error(invalid) };

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      throw new Error("Supabase is not configured. Category creation is unavailable.");
    }

    const payload = {
      id: deriveCategoryId(input.name),
      name: input.name.trim(),
      description: input.description.trim(),
    };
    if (isDev) {
      console.log("[admin-categories-debug] create payload", payload);
    }

    const { data, error } = await supabase
      .from("categories")
      .insert(payload)
      .select("id, name, description, created_at")
      .single();

    if (isDev) {
      console.log("[admin-categories-debug] create raw response", { data, error });
    }

    if (error) throw error;
    return {
      data: data
        ? mapCategory(
            data as {
              id: string;
              name: string;
              description: string;
              created_at: string;
            },
          )
        : null,
      error: null,
    };
  } catch (error) {
    const normalized = normalizeCategoryError(error);
    logCategoriesError("createCategory", normalized);
    return { data: null, error: normalized };
  }
}

export async function updateCategory(
  categoryId: string,
  input: CategoryWriteInput,
): Promise<CategoryMutationResult> {
  if (!categoryId.trim()) return { data: null, error: new Error("Category id is required.") };
  if (!input.name.trim()) return { data: null, error: new Error("Category name is required.") };
  if (!input.description.trim()) {
    return { data: null, error: new Error("Category description is required.") };
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      throw new Error("Supabase is not configured. Category update is unavailable.");
    }

    const payload = {
      name: input.name.trim(),
      description: input.description.trim(),
    };
    if (isDev) {
      console.log("[admin-categories-debug] update payload", { categoryId, payload });
    }

    const { data, error } = await supabase
      .from("categories")
      .update(payload)
      .eq("id", categoryId.trim())
      .select("id, name, description, created_at")
      .single();

    if (isDev) {
      console.log("[admin-categories-debug] update raw response", {
        categoryId,
        data,
        error,
      });
    }

    if (error) throw error;
    return {
      data: data
        ? mapCategory(
            data as {
              id: string;
              name: string;
              description: string;
              created_at: string;
            },
          )
        : null,
      error: null,
    };
  } catch (error) {
    const normalized = normalizeCategoryError(error);
    logCategoriesError("updateCategory", normalized);
    return { data: null, error: normalized };
  }
}

export async function deleteCategory(categoryId: string): Promise<CategoryDeleteResult> {
  if (!categoryId.trim()) return { success: false, error: new Error("Category id is required.") };

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      throw new Error("Supabase is not configured. Category deletion is unavailable.");
    }

    if (isDev) {
      console.log("[admin-categories-debug] delete id", { categoryId });
    }

    const { data, error } = await supabase
      .from("categories")
      .delete()
      .eq("id", categoryId.trim())
      .select("id");

    if (isDev) {
      console.log("[admin-categories-debug] delete raw response", {
        categoryId,
        data,
        error,
      });
    }

    if (error) throw error;
    if (!data?.length) throw new Error("No category row was deleted.");
    return { success: true, error: null };
  } catch (error) {
    const normalized = normalizeCategoryError(error);
    logCategoriesError("deleteCategory", normalized);
    return { success: false, error: normalized };
  }
}
