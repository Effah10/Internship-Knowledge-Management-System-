import { AnnouncementsClientPage } from "@/app/announcements/announcements-client";
import type { Announcement } from "@/lib/types/entities";
import { getAllAnnouncements } from "@/services/announcements.service";

export const dynamic = "force-dynamic";

export default async function AnnouncementsPage() {
  let announcements: Announcement[] = [];
  let loadError = false;

  try {
    announcements = await getAllAnnouncements({ throwOnError: true });
  } catch (error) {
    loadError = true;
    console.error("[announcements.page] Failed to load announcements:", error);
  }

  return (
    <AnnouncementsClientPage
      announcements={announcements}
      loadError={loadError}
    />
  );
}
