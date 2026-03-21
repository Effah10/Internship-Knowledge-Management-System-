import { announcements as mockAnnouncements } from "@/data/mock-data";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types";
import type { Announcement } from "@/lib/types/entities";

type AnnouncementRow = Database["public"]["Tables"]["announcements"]["Row"];
type AnnouncementInsert = Database["public"]["Tables"]["announcements"]["Insert"];
type AnnouncementUpdate = Database["public"]["Tables"]["announcements"]["Update"];

function mapAnnouncement(row: AnnouncementRow): Announcement {
  return {
    id: row.id,
    title: row.title,
    summary: row.summary,
    publishedAt: row.published_at,
    pinned: row.pinned,
    important: row.important,
  };
}

function sortAnnouncements(items: Announcement[]) {
  return [...items].sort((left, right) => {
    if (left.pinned && !right.pinned) {
      return -1;
    }

    if (!left.pinned && right.pinned) {
      return 1;
    }

    return right.publishedAt.localeCompare(left.publishedAt);
  });
}

export async function getAllAnnouncements() {
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    return sortAnnouncements(mockAnnouncements);
  }

  const { data, error } = await supabase
    .from("announcements")
    .select("*")
    .eq("published", true)
    .order("published_at", { ascending: false });

  if (error || !data) {
    return sortAnnouncements(mockAnnouncements);
  }

  return sortAnnouncements(data.map(mapAnnouncement));
}

export async function getAnnouncementById(id: string) {
  const announcements = await getAllAnnouncements();
  return announcements.find((announcement) => announcement.id === id) ?? null;
}

export async function createAnnouncement(payload: AnnouncementInsert) {
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    return {
      data: null,
      error: new Error("Supabase is not configured. Announcement creation is unavailable."),
    };
  }

  const table = supabase.from("announcements") as any;
  const { data, error } = await table.insert(payload).select().single();

  return {
    data: data ? mapAnnouncement(data) : null,
    error: error ?? null,
  };
}

export async function updateAnnouncement(id: string, payload: AnnouncementUpdate) {
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    return {
      data: null,
      error: new Error("Supabase is not configured. Announcement updates are unavailable."),
    };
  }

  const table = supabase.from("announcements") as any;
  const { data, error } = await table.update(payload).eq("id", id).select().single();

  return {
    data: data ? mapAnnouncement(data) : null,
    error: error ?? null,
  };
}

export async function deleteAnnouncement(id: string) {
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    return {
      success: false,
      error: new Error("Supabase is not configured. Announcement deletion is unavailable."),
    };
  }

  const table = supabase.from("announcements") as any;
  const { error } = await table.delete().eq("id", id);
  return { success: !error, error: error ?? null };
}
