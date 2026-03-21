import { categories as mockCategories } from "@/data/mock-data";
import type { Category } from "@/lib/types/entities";

export async function getAllCategories(): Promise<Category[]> {
  return mockCategories;
}

export async function getCategoryById(id: string): Promise<Category | null> {
  return mockCategories.find((category) => category.id === id) ?? null;
}
