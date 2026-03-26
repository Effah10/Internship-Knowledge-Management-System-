"use server";

import { revalidatePath } from "next/cache";
import type { Category } from "@/lib/types/entities";
import {
  createCategory,
  deleteCategory,
  listCategoriesForAdmin,
  updateCategory,
} from "@/services/categories";
import type { CategoryWriteInput } from "@/services/categories";

function revalidateCategorySurfaces() {
  revalidatePath("/admin/categories");
  revalidatePath("/admin");
  revalidatePath("/admin/articles");
}

async function categoriesAfterMutation(): Promise<{
  categories: Category[] | null;
  warning?: string;
}> {
  const { categories, error } = await listCategoriesForAdmin();
  if (error) {
    return {
      categories: null,
      warning: `Saved in Supabase, but categories list reload failed: ${error}`,
    };
  }
  return { categories };
}

export async function createCategoryAction(input: CategoryWriteInput) {
  const { error } = await createCategory(input);
  if (error) {
    return {
      ok: false as const,
      message: error.message,
      categories: [] as Category[],
    };
  }

  revalidateCategorySurfaces();
  const { categories, warning } = await categoriesAfterMutation();
  return {
    ok: true as const,
    categories,
    ...(warning ? { warning } : {}),
  };
}

export async function updateCategoryAction(
  id: string,
  input: Omit<CategoryWriteInput, "id">,
) {
  const { error } = await updateCategory(id, input);
  if (error) {
    return {
      ok: false as const,
      message: error.message,
      categories: [] as Category[],
    };
  }

  revalidateCategorySurfaces();
  const { categories, warning } = await categoriesAfterMutation();
  return {
    ok: true as const,
    categories,
    ...(warning ? { warning } : {}),
  };
}

export async function deleteCategoryAction(id: string) {
  const { success, error } = await deleteCategory(id);
  if (!success || error) {
    return {
      ok: false as const,
      message: error?.message ?? "Could not delete category.",
      categories: [] as Category[],
    };
  }

  revalidateCategorySurfaces();
  const { categories, warning } = await categoriesAfterMutation();
  return {
    ok: true as const,
    categories,
    ...(warning ? { warning } : {}),
  };
}

