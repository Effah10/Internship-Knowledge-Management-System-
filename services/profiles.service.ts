import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { Profile, UserRole } from "@/lib/types/entities";

type ProfileRow = {
  id: string;
  full_name: string | null;
  email: string | null;
  role: UserRole;
  created_at: string;
  updated_at?: string;
};

type QueryOptions = {
  throwOnError?: boolean;
};

type MutationResult = {
  data: Profile | null;
  error: Error | null;
};

export type ProfileWriteInput = {
  fullName: string;
  email: string;
  role: UserRole;
};

export type ProfilesListResult = {
  profiles: Profile[];
  error: string | null;
};

export type CreateUserAdminInput = {
  fullName: string;
  email: string;
  password: string;
  role: UserRole;
};

const IS_DEV = process.env.NODE_ENV === "development";

function toError(error: unknown, fallbackMessage: string) {
  if (error instanceof Error) return error;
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

function normalizeProfileError(error: unknown): Error {
  const message = toError(error, "Profile operation failed.").message.toLowerCase();
  if (message.includes("row-level security") || message.includes("permission denied")) {
    return new Error("Permission denied by row-level security for profiles.");
  }
  if (message.includes("already been registered") || message.includes("already registered")) {
    return new Error("A user with this email already exists.");
  }
  return toError(error, "Profile operation failed.");
}

function logProfilesDebug(message: string, payload?: unknown) {
  if (!IS_DEV) return;
  console.log(`[admin-profiles-debug] ${message}`, payload ?? {});
}

function logProfilesError(context: string, error: unknown) {
  if (!IS_DEV) return;
  if (
    error &&
    typeof error === "object" &&
    "message" in error
  ) {
    const e = error as {
      message: string;
      code?: string;
      details?: string;
      hint?: string;
    };
    console.error(`[profiles.service] ${context}`, {
      message: e.message,
      code: e.code,
      details: e.details,
      hint: e.hint,
    });
    return;
  }
  console.error(`[profiles.service] ${context}`, error);
}

function mapProfile(row: ProfileRow): Profile {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    number: null,
    className: null,
    yearGroup: null,
    role: row.role,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function validateWriteInput(input: ProfileWriteInput): string | null {
  const role = input.role;
  if (role !== "student" && role !== "admin") {
    return "Role must be student or admin.";
  }
  if (!input.email.trim()) {
    return "Email is required.";
  }
  return null;
}

function validateCreateUserInput(input: CreateUserAdminInput): string | null {
  if (!input.fullName.trim()) return "Full name is required.";
  if (!input.email.trim()) return "Email is required.";
  if (!input.password || input.password.length < 6) {
    return "Password must be at least 6 characters.";
  }
  if (input.role !== "student" && input.role !== "admin") {
    return "Role must be student or admin.";
  }
  return null;
}

function mapUpdatePayload(input: ProfileWriteInput) {
  return {
    full_name: input.fullName.trim() || null,
    email: input.email.trim(),
    role: input.role,
  };
}

function handleQueryError(error: unknown, options?: QueryOptions): [] {
  const normalizedError = toError(error, "Profiles query failed.");
  logProfilesError("Query failed", error);
  if (options?.throwOnError) throw normalizedError;
  return [];
}

export async function listProfilesForAdmin(): Promise<ProfilesListResult> {
  try {
    const profiles = await getAllProfiles({ throwOnError: true });
    return { profiles, error: null };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load profiles.";
    return { profiles: [], error: message };
  }
}

export async function getAllProfiles(options?: QueryOptions) {
  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) throw new Error("Supabase is not configured for profiles.");

    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, email, role, created_at")
      .order("created_at", { ascending: false });

    if (error) throw error;
    logProfilesDebug("fetch result", {
      count: data?.length ?? 0,
      userIds: (data ?? []).map((row) => (row as { id: string }).id),
    });
    return (data ?? []).map((row) => mapProfile(row as ProfileRow));
  } catch (error) {
    return handleQueryError(error, options);
  }
}

export async function updateProfileForAdmin(
  profileId: string,
  payload: ProfileWriteInput,
): Promise<MutationResult> {
  const invalid = validateWriteInput(payload);
  if (invalid) return { data: null, error: new Error(invalid) };
  const id = profileId.trim();
  if (!id) return { data: null, error: new Error("Profile id is required.") };

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      throw new Error("Supabase is not configured. Profile update is unavailable.");
    }

    const updatePayload = mapUpdatePayload(payload);
    logProfilesDebug("update payload", { id, payload: updatePayload });

    const { data, error } = await supabase
      .from("profiles")
      .update(updatePayload)
      .eq("id", id)
      .select("id, full_name, email, role, created_at")
      .single();

    logProfilesDebug("update raw response", { id, data, error });

    if (error) throw error;
    logProfilesDebug("update success", { id });
    return { data: data ? mapProfile(data as ProfileRow) : null, error: null };
  } catch (error) {
    const normalizedError = normalizeProfileError(error);
    logProfilesError("Update failed", error);
    console.error("[profiles.service] Update failed:", normalizedError);
    return { data: null, error: normalizedError };
  }
}

export async function createUserForAdmin(
  input: CreateUserAdminInput,
): Promise<MutationResult> {
  const invalid = validateCreateUserInput(input);
  if (invalid) return { data: null, error: new Error(invalid) };

  const supabaseAdmin = createSupabaseAdminClient();
  if (!supabaseAdmin) {
    return {
      data: null,
      error: new Error(
        "Supabase service role is not configured. Add SUPABASE_SERVICE_ROLE_KEY.",
      ),
    };
  }

  const fullName = input.fullName.trim();
  const email = input.email.trim().toLowerCase();

  try {
    logProfilesDebug("create user payload", {
      fullName,
      email,
      role: input.role,
      hasPassword: Boolean(input.password),
    });

    const { data: createData, error: createError } =
      await supabaseAdmin.auth.admin.createUser({
        email,
        password: input.password,
        email_confirm: true,
        user_metadata: { full_name: fullName },
      });

    if (IS_DEV) {
      logProfilesDebug("create auth user raw response", {
        userId: createData.user?.id ?? null,
        error: createError,
      });
    }

    if (createError || !createData.user?.id) {
      throw createError ?? new Error("Could not create auth user.");
    }

    const profilePayload = {
      id: createData.user.id,
      full_name: fullName || null,
      email,
      role: input.role,
    };

    const { data: profileData, error: profileError } = await supabaseAdmin
      .from("profiles")
      .upsert(profilePayload, { onConflict: "id" })
      .select("id, full_name, email, role, created_at")
      .single();

    logProfilesDebug("create profile upsert raw response", {
      userId: createData.user.id,
      data: profileData,
      error: profileError,
    });

    if (profileError || !profileData) {
      await supabaseAdmin.auth.admin.deleteUser(createData.user.id);
      throw profileError ?? new Error("Could not create profile row.");
    }

    return { data: mapProfile(profileData as ProfileRow), error: null };
  } catch (error) {
    const normalizedError = normalizeProfileError(error);
    logProfilesError("Create user failed", error);
    return { data: null, error: normalizedError };
  }
}

