import { AdminProfilesClient } from "@/app/admin/profiles/admin-profiles-client";
import { listProfilesForAdmin } from "@/services/profiles";

export const dynamic = "force-dynamic";

export default async function AdminProfilesPage() {
  const { profiles, error } = await listProfilesForAdmin();

  return (
    <AdminProfilesClient
      initialProfiles={profiles}
      fetchError={error}
    />
  );
}

