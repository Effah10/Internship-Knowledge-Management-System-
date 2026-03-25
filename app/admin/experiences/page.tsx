import { loadAdminWorkspaceData } from "@/lib/admin/load-workspace-data";
import { requireAdminUser } from "@/lib/auth/guards";
import { AdminPageClient } from "@/app/admin/admin-page-client";

export default async function AdminExperiencesPage() {
  await requireAdminUser({ redirectTo: "/login" });
  const data = await loadAdminWorkspaceData();

  return <AdminPageClient singleEntity="experiences" {...data} />;
}
