import type { Profile, UserRole } from "@/lib/types/entities";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types";

export type AuthProfile = Profile;

type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
const IS_DEV = process.env.NODE_ENV === "development";
const DEFAULT_ADMIN_EMAILS = ["admin@umat.edu.gh"];

export type AdminAccessState =
  | {
      ok: true;
      userId: string;
      profile: AuthProfile;
    }
  | {
      ok: false;
      userId: string | null;
      reason:
        | "no_user"
        | "supabase_unavailable"
        | "profile_unreadable"
        | "profile_missing"
        | "role_not_admin";
      role?: UserRole;
    };

function logAuthDebug(message: string, payload?: unknown) {
  if (!IS_DEV) return;
  console.log(`[auth-server] ${message}`, payload ?? {});
}

function getAdminEmailAllowlist() {
  const fromEnv = (process.env.ADMIN_EMAIL_ALLOWLIST ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
  return new Set([...DEFAULT_ADMIN_EMAILS, ...fromEnv]);
}

function isAllowlistedAdminEmail(email: string | null | undefined) {
  if (!email) return false;
  return getAdminEmailAllowlist().has(email.trim().toLowerCase());
}

function mapProfile(profile: ProfileRow): AuthProfile {
  return {
    id: profile.id,
    fullName: profile.full_name,
    email: profile.email,
    number: profile.number,
    className: profile.class_name,
    yearGroup: profile.year_group,
    role: profile.role,
    createdAt: profile.created_at,
    updatedAt: profile.updated_at,
  };
}

export async function getCurrentUser() {
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    logAuthDebug("getCurrentUser: supabase unavailable");
    return null;
  }

  const { data, error } = await supabase.auth.getUser();

  if (error) {
    logAuthDebug("getCurrentUser: auth.getUser error", {
      message: error.message,
      code: (error as { code?: string }).code,
    });
    return null;
  }

  logAuthDebug("getCurrentUser: resolved", { userId: data.user?.id ?? null });
  return data.user ?? null;
}

export async function getCurrentProfile(
  options?: { userId?: string },
): Promise<AuthProfile | null> {
  const resolvedUserId = options?.userId ?? (await getCurrentUser())?.id ?? null;
  const supabase = await createServerSupabaseClient();

  if (!resolvedUserId || !supabase) {
    logAuthDebug("getCurrentProfile: prerequisites missing", {
      userId: resolvedUserId,
      hasSupabase: Boolean(supabase),
    });
    return null;
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", resolvedUserId)
    .maybeSingle();

  if (error) {
    logAuthDebug("getCurrentProfile: query error", {
      userId: resolvedUserId,
      message: error.message,
      code: (error as { code?: string }).code,
      details: (error as { details?: string }).details,
    });
    return null;
  }

  if (!data) {
    logAuthDebug("getCurrentProfile: no profile row", { userId: resolvedUserId });
    return null;
  }

  logAuthDebug("getCurrentProfile: resolved", {
    userId: resolvedUserId,
    role: (data as ProfileRow).role,
  });
  return mapProfile(data as ProfileRow);
}

export async function getCurrentUserRole(): Promise<UserRole | null> {
  const profile = await getCurrentProfile();
  return profile?.role ?? null;
}

export async function resolveAdminAccessState(): Promise<AdminAccessState> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    logAuthDebug("resolveAdminAccessState: supabase unavailable");
    return { ok: false, userId: null, reason: "supabase_unavailable" };
  }

  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError || !authData.user) {
    logAuthDebug("resolveAdminAccessState: no authenticated user", {
      message: authError?.message,
      code: (authError as { code?: string } | undefined)?.code,
    });
    return { ok: false, userId: null, reason: "no_user" };
  }

  const userId = authData.user.id;
  const email = authData.user.email ?? null;
  logAuthDebug("resolveAdminAccessState: auth user", { userId });

  const { data: profileData, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (profileError) {
    logAuthDebug("resolveAdminAccessState: profile query denied/failed", {
      userId,
      email,
      message: profileError.message,
      code: (profileError as { code?: string }).code,
      details: (profileError as { details?: string }).details,
    });
    if (isAllowlistedAdminEmail(email)) {
      logAuthDebug("resolveAdminAccessState: allowlist fallback granted", {
        userId,
        email,
      });
      return {
        ok: true,
        userId,
        profile: {
          id: userId,
          fullName: authData.user.user_metadata?.full_name ?? null,
          email,
          number: null,
          className: null,
          yearGroup: null,
          role: "admin",
        },
      };
    }
    return { ok: false, userId, reason: "profile_unreadable" };
  }

  if (!profileData) {
    logAuthDebug("resolveAdminAccessState: profile missing", { userId });
    if (isAllowlistedAdminEmail(email)) {
      logAuthDebug("resolveAdminAccessState: allowlist fallback granted", {
        userId,
        email,
      });
      return {
        ok: true,
        userId,
        profile: {
          id: userId,
          fullName: authData.user.user_metadata?.full_name ?? null,
          email,
          number: null,
          className: null,
          yearGroup: null,
          role: "admin",
        },
      };
    }
    return { ok: false, userId, reason: "profile_missing" };
  }

  const profile = mapProfile(profileData as ProfileRow);
  logAuthDebug("resolveAdminAccessState: profile role resolved", {
    userId,
    role: profile.role,
  });

  if (profile.role !== "admin") {
    return { ok: false, userId, reason: "role_not_admin", role: profile.role };
  }

  return { ok: true, userId, profile };
}
