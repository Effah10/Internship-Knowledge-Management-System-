import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Announcement } from "@/lib/types/entities";

type AnnouncementRow = {
  id: string;
  title: string;
  content: string;
  is_important: boolean | null;
  created_at: string;
};

export type AnnouncementWriteInput = {
  title: string;
  content: string;
  isImportant?: boolean;
};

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

export type AnnouncementsListResult = {
  announcements: Announcement[];
  error: string | null;
};

const IS_DEV = process.env.NODE_ENV === "development";

type PostgrestErrorLike = {
  message?: string;
  code?: string;
  details?: string;
  hint?: string;
};

function toError(error: unknown, fallbackMessage: string) {
  if (error instanceof Error) {
    return error;
  }
  if (
    error &&
    typeof error === "object" &&
    "message" in error &&
    typeof (error as { message: unknown }).message === "string"
  ) {
    return new Error((error as { message: string }).message);
  }
  return new Error(fallbackMessage);
}

function normalizeAnnouncementError(error: unknown): Error {
  const e = error as PostgrestErrorLike;
  const code = e?.code ?? "";
  const msg = (e?.message ?? "").toLowerCase();

  if (
    code === "42501" ||
    msg.includes("row-level security") ||
    msg.includes("permission denied")
  ) {
    return new Error(
      "Permission denied by row-level security for announcements.",
    );
  }

  return toError(error, "Announcement operation failed.");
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
  const important = Boolean(row.is_important);
  return {
    id: row.id,
    title: row.title,
    summary: row.content,
    publishedAt: row.created_at.slice(0, 10),
    pinned: important,
    important,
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

function mapCreatePayload(input: AnnouncementWriteInput) {
  return {
    title: input.title.trim(),
    content: input.content.trim(),
    is_important: Boolean(input.isImportant),
  };
}

function mapUpdatePayload(input: AnnouncementWriteInput) {
  return {
    title: input.title.trim(),
    content: input.content.trim(),
    is_important: Boolean(input.isImportant),
  };
}

function validateWriteInput(input: AnnouncementWriteInput): string | null {
  if (!input.title.trim()) {
    return "Title is required.";
  }
  if (!input.content.trim()) {
    return "Content is required.";
  }
  return null;
}

export async function listAnnouncementsForAdmin(): Promise<AnnouncementsListResult> {
  try {
    const announcements = await getAllAnnouncements({ throwOnError: true });
    return { announcements, error: null };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load announcements.";
    return { announcements: [], error: message };
  }
}

export async function getAllAnnouncements(options?: QueryOptions) {
  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error("Supabase is not configured for announcements.");
    }

    const { data, error } = await supabase
      .from("announcements")
      .select("id, title, content, is_important, created_at")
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
      .select("id, title, content, is_important, created_at")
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
  payload: AnnouncementWriteInput,
): Promise<MutationResult> {
  const invalid = validateWriteInput(payload);
  if (invalid) {
    return { data: null, error: new Error(invalid) };
  }

  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error(
        "Supabase is not configured. Announcement creation is unavailable.",
      );
    }

    const insertPayload = mapCreatePayload(payload);
    if (IS_DEV) {
      console.log("[admin-announcements-debug] create payload", insertPayload);
    }

    const { data, error } = await supabase
      .from("announcements")
      .insert(insertPayload)
      .select("id, title, content, is_important, created_at")
      .single();

    if (IS_DEV) {
      console.log("[admin-announcements-debug] create raw response", {
        data,
        error,
      });
    }

    if (error) {
      throw error;
    }

    return {
      data: data ? mapAnnouncement(data) : null,
      error: null,
    };
  } catch (error) {
    const normalizedError = normalizeAnnouncementError(error);
    console.error("[announcements.service] Create failed:", normalizedError);

    return {
      data: null,
      error: normalizedError,
    };
  }
}

export async function updateAnnouncement(
  id: string,
  payload: AnnouncementWriteInput,
): Promise<MutationResult> {
  const invalid = validateWriteInput(payload);
  if (invalid) {
    return { data: null, error: new Error(invalid) };
  }

  const announcementId = id.trim();
  if (!announcementId) {
    return { data: null, error: new Error("Announcement id is required.") };
  }

  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error(
        "Supabase is not configured. Announcement updates are unavailable.",
      );
    }

    const updatePayload = mapUpdatePayload(payload);
    if (IS_DEV) {
      console.log("[admin-announcements-debug] update payload", {
        announcementId,
        payload: updatePayload,
      });
    }

    const { data, error } = await supabase
      .from("announcements")
      .update(updatePayload)
      .eq("id", announcementId)
      .select("id, title, content, is_important, created_at")
      .single();

    if (IS_DEV) {
      console.log("[admin-announcements-debug] update raw response", {
        announcementId,
        data,
        error,
      });
    }

    if (error) {
      throw error;
    }

    return {
      data: data ? mapAnnouncement(data) : null,
      error: null,
    };
  } catch (error) {
    const normalizedError = normalizeAnnouncementError(error);
    console.error("[announcements.service] Update failed:", normalizedError);

    return {
      data: null,
      error: normalizedError,
    };
  }
}

export async function deleteAnnouncement(id: string): Promise<DeleteResult> {
  const announcementId = id.trim();
  if (!announcementId) {
    return { success: false, error: new Error("Announcement id is required.") };
  }

  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error(
        "Supabase is not configured. Announcement deletion is unavailable.",
      );
    }

    const { data, error } = await supabase
      .from("announcements")
      .delete()
      .eq("id", announcementId)
      .select("id");

    if (IS_DEV) {
      console.log("[admin-announcements-debug] delete raw response", {
        announcementId,
        data,
        error,
      });
    }

    if (error) {
      throw error;
    }

    if (!data?.length) {
      throw new Error("No announcement row was deleted.");
    }

    return {
      success: true,
      error: null,
    };
  } catch (error) {
    const normalizedError = normalizeAnnouncementError(error);
    console.error("[announcements.service] Delete failed:", normalizedError);

    return {
      success: false,
      error: normalizedError,
    };
  }
}
