import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Announcement } from "@/lib/types/entities";

type AnnouncementRow = {
  id: string;
  title: string;
  content: string;
  is_important: boolean | null;
  created_at: string;
  updated_at: string;
};

export type AnnouncementCreateInput = {
  title: string;
  summary: string;
  publishedAt?: string;
  pinned?: boolean;
  important?: boolean;
};

export type AnnouncementUpdateInput = Partial<AnnouncementCreateInput>;

type MutationResult = {
  data: Announcement | null;
  error: Error | null;
};

type DeleteResult = {
  success: boolean;
  error: Error | null;
};

type QueryOptions = {
  throwOnError?: boolean;
};

function toError(error: unknown, fallbackMessage: string) {
  return error instanceof Error ? error : new Error(fallbackMessage);
}

function handleQueryError(error: unknown, options?: QueryOptions): [] {
  const normalizedError = toError(error, "Announcements query failed.");
  console.error("[announcements.service] Query failed:", normalizedError);

  if (options?.throwOnError) {
    throw normalizedError;
  }

  return [];
}

function mapAnnouncement(row: AnnouncementRow): Announcement {
  return {
    id: row.id,
    title: row.title,
    summary: row.content,
    publishedAt: row.created_at.slice(0, 10),
    pinned: false,
    important: Boolean(row.is_important),
  };
}

function sortAnnouncements(items: Announcement[]) {
  return [...items].sort((left, right) => {
    if (left.important && !right.important) {
      return -1;
    }

    if (!left.important && right.important) {
      return 1;
    }

    return right.publishedAt.localeCompare(left.publishedAt);
  });
}

function mapCreatePayload(input: AnnouncementCreateInput) {
  return {
    title: input.title,
    content: input.summary,
    is_important: input.important ?? false,
    created_at: input.publishedAt
      ? new Date(input.publishedAt).toISOString()
      : undefined,
  };
}

function mapUpdatePayload(input: AnnouncementUpdateInput) {
  return {
    title: input.title,
    content: input.summary,
    is_important:
      typeof input.important === "boolean" ? input.important : undefined,
    created_at: input.publishedAt
      ? new Date(input.publishedAt).toISOString()
      : undefined,
    updated_at: new Date().toISOString(),
  };
}

export async function getAllAnnouncements(options?: QueryOptions) {
  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error("Supabase is not configured for announcements.");
    }

    const { data, error } = await supabase
      .from("announcements")
      .select("id, title, content, is_important, created_at, updated_at")
      .order("is_important", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      throw error;
    }

    return sortAnnouncements((data ?? []).map((row) => mapAnnouncement(row)));
  } catch (error) {
    return handleQueryError(error, options);
  }
}

export async function getAnnouncementById(id: string, options?: QueryOptions) {
  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error("Supabase is not configured for announcements.");
    }

    const { data, error } = await supabase
      .from("announcements")
      .select("id, title, content, is_important, created_at, updated_at")
      .eq("id", id)
      .single();

    if (error) {
      throw error;
    }

    return data ? mapAnnouncement(data) : null;
  } catch (error) {
    const normalizedError = toError(error, "Announcement lookup failed.");
    console.error("[announcements.service] Lookup failed:", normalizedError);

    if (options?.throwOnError) {
      throw normalizedError;
    }

    return null;
  }
}

export async function createAnnouncement(
  payload: AnnouncementCreateInput,
): Promise<MutationResult> {
  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error("Supabase is not configured. Announcement creation is unavailable.");
    }

    const table = supabase.from("announcements") as any;
    const { data, error } = await table
      .insert(mapCreatePayload(payload))
      .select("id, title, content, is_important, created_at, updated_at")
      .single();

    if (error) {
      throw error;
    }

    return {
      data: data ? mapAnnouncement(data) : null,
      error: null,
    };
  } catch (error) {
    const normalizedError = toError(error, "Announcement creation failed.");
    console.error("[announcements.service] Create failed:", normalizedError);

    return {
      data: null,
      error: normalizedError,
    };
  }
}

export async function updateAnnouncement(
  id: string,
  payload: AnnouncementUpdateInput,
): Promise<MutationResult> {
  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error("Supabase is not configured. Announcement updates are unavailable.");
    }

    const table = supabase.from("announcements") as any;
    const { data, error } = await table
      .update(mapUpdatePayload(payload))
      .eq("id", id)
      .select("id, title, content, is_important, created_at, updated_at")
      .single();

    if (error) {
      throw error;
    }

    return {
      data: data ? mapAnnouncement(data) : null,
      error: null,
    };
  } catch (error) {
    const normalizedError = toError(error, "Announcement update failed.");
    console.error("[announcements.service] Update failed:", normalizedError);

    return {
      data: null,
      error: normalizedError,
    };
  }
}

export async function deleteAnnouncement(id: string): Promise<DeleteResult> {
  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error("Supabase is not configured. Announcement deletion is unavailable.");
    }

    const table = supabase.from("announcements") as any;
    const { error } = await table.delete().eq("id", id);

    if (error) {
      throw error;
    }

    return {
      success: true,
      error: null,
    };
  } catch (error) {
    const normalizedError = toError(error, "Announcement deletion failed.");
    console.error("[announcements.service] Delete failed:", normalizedError);

    return {
      success: false,
      error: normalizedError,
    };
  }
}
