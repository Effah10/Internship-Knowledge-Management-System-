"use server";

import { revalidatePath } from "next/cache";
import type { Announcement } from "@/lib/types/entities";
import {
  createAnnouncement,
  deleteAnnouncement,
  listAnnouncementsForAdmin,
  updateAnnouncement,
} from "@/services/announcements";
import type { AnnouncementWriteInput } from "@/services/announcements.service";

function revalidateAnnouncementSurfaces() {
  revalidatePath("/admin/announcements");
  revalidatePath("/admin");
  revalidatePath("/announcements");
}

async function announcementsAfterMutation(): Promise<{
  announcements: Announcement[] | null;
  warning?: string;
}> {
  const { announcements, error } = await listAnnouncementsForAdmin();

  if (error) {
    return {
      announcements: null,
      warning: `Saved in Supabase, but announcement list reload failed: ${error}`,
    };
  }

  return { announcements };
}

export async function createAnnouncementAction(input: AnnouncementWriteInput) {
  const { error } = await createAnnouncement(input);
  if (error) {
    return {
      ok: false as const,
      message: error.message,
      announcements: [] as Announcement[],
    };
  }

  revalidateAnnouncementSurfaces();
  const { announcements, warning } = await announcementsAfterMutation();
  return {
    ok: true as const,
    announcements,
    ...(warning ? { warning } : {}),
  };
}

export async function updateAnnouncementAction(
  id: string,
  input: AnnouncementWriteInput,
) {
  const { error } = await updateAnnouncement(id, input);
  if (error) {
    return {
      ok: false as const,
      message: error.message,
      announcements: [] as Announcement[],
    };
  }

  revalidateAnnouncementSurfaces();
  const { announcements, warning } = await announcementsAfterMutation();
  return {
    ok: true as const,
    announcements,
    ...(warning ? { warning } : {}),
  };
}

export async function deleteAnnouncementAction(id: string) {
  const { success, error } = await deleteAnnouncement(id);
  if (!success || error) {
    return {
      ok: false as const,
      message: error?.message ?? "Could not delete announcement.",
      announcements: [] as Announcement[],
    };
  }

  revalidateAnnouncementSurfaces();
  const { announcements, warning } = await announcementsAfterMutation();
  return {
    ok: true as const,
    announcements,
    ...(warning ? { warning } : {}),
  };
}

