import { AdminPageClient } from "@/app/admin/admin-page-client";
import { loadAdminWorkspaceData } from "@/lib/admin/load-workspace-data";

export default async function AdminExperiencesPage() {
  const data = await loadAdminWorkspaceData();

  return <AdminPageClient entityOnly="experiences" {...data} />;
}
