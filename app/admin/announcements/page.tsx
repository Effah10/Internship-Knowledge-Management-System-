import { listAnnouncementsForAdmin } from "@/services/announcements";
import { AdminAnnouncementsClient } from "./admin-announcements-client";

export default async function AdminAnnouncementsPage() {
  const { announcements, error: fetchError } = await listAnnouncementsForAdmin();

  return (
    <AdminAnnouncementsClient
      initialAnnouncements={announcements}
      fetchError={fetchError}
    />
  );
}
