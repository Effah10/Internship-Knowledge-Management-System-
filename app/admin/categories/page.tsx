import { AdminCategoriesClient } from "@/app/admin/categories/admin-categories-client";
import { listCategoriesForAdmin } from "@/services/categories";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const { categories, error } = await listCategoriesForAdmin();

  return (
    <AdminCategoriesClient
      initialCategories={categories}
      fetchError={error}
    />
  );
}

