import { AdminResourceSubmissionsClient } from "@/app/admin/resource-submissions/admin-resource-submissions-client";
import { listResourceSubmissionsForAdmin } from "@/services/resource-submissions-admin.service";

export const dynamic = "force-dynamic";

export default async function AdminResourceSubmissionsPage() {
  const { submissions, error } = await listResourceSubmissionsForAdmin();

  return (
    <AdminResourceSubmissionsClient
      initialSubmissions={submissions}
      fetchError={error}
    />
  );
}
