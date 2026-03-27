import { listAnnouncementsForAdmin } from "@/services/announcements";
import { AdminAnnouncementsClient } from "./admin-announcements-client";

export const dynamic = "force-dynamic";

export default async function AdminAnnouncementsPage() {
  const { announcements, error: fetchError } = await listAnnouncementsForAdmin();

  return (
    <AdminAnnouncementsClient
      initialAnnouncements={announcements}
      fetchError={fetchError}
    />
  );
}
