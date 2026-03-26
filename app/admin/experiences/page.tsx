import { AdminExperiencesClient } from "@/app/admin/experiences/admin-experiences-client";
import { listExperiencesForAdmin } from "@/services/experiences";

export const dynamic = "force-dynamic";

export default async function AdminExperiencesPage() {
  const { experiences, error } = await listExperiencesForAdmin();

  return (
    <AdminExperiencesClient
      initialExperiences={experiences}
      fetchError={error}
    />
  );
}
