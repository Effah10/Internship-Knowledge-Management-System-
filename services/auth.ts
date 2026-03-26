import type { AuthError, Session, User } from "@supabase/supabase-js";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type { Database } from "@/lib/supabase/types";
import type { UserRole } from "@/lib/types/entities";

type ProfilesInsert = Database["public"]["Tables"]["profiles"]["Insert"];
const IS_DEV = process.env.NODE_ENV === "development";

export type SignInPayload = {
  email: string;
  password: string;
};

export type SignInResult = {
  user: User | null;
  error: Pick<AuthError, "message"> | null;
};

/** Where to send the user after login, based on `profiles.role`. */
export function getPostLoginRedirectPath(role: UserRole): string {
  return role === "admin" ? "/admin" : "/";
}

/** @deprecated Use {@link getPostLoginRedirectPath} (student now goes to `/`). */
export function resolvePostLoginPath(role: UserRole): string {
  return getPostLoginRedirectPath(role);
}

export function formatAuthErrorMessage(
  error: Pick<AuthError, "message"> | { message: string } | null | undefined,
): string {
  if (!error?.message) {
    return "Something went wrong. Please try again.";
  }
  const raw = error.message;
  const msg = raw.toLowerCase();
  if (
    msg.includes("invalid login credentials") ||
    msg.includes("invalid_credentials") ||
    msg.includes("invalid email or password")
  ) {
    return "Incorrect email or password.";
  }
  if (msg.includes("email not confirmed")) {
    return "Please confirm your email before signing in.";
  }
  if (msg.includes("network") || msg.includes("fetch")) {
    return "Network error. Check your connection and try again.";
  }
  return raw;
}

/**
 * Reads `profiles.role` for the signed-in user (client-side, after session exists).
 */
export async function fetchProfileRoleForUserId(
  userId: string,
): Promise<{ role: UserRole | null; error: string | null }> {
  const supabase = createBrowserSupabaseClient();

  if (!supabase) {
    if (IS_DEV) {
      console.log("[auth-client] fetchProfileRoleForUserId: supabase unavailable", {
        userId,
      });
    }
    return { role: null, error: "App configuration error. Missing Supabase keys." };
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    if (IS_DEV) {
      console.log("[auth-client] fetchProfileRoleForUserId: query error", {
        userId,
        message: error.message,
        code: (error as { code?: string }).code,
        details: (error as { details?: string }).details,
      });
    }
    return {
      role: null,
      error: "We couldn’t load your profile. Try again or contact the Training Unit.",
    };
  }

  const role = (data as { role: UserRole } | null)?.role;
  if (IS_DEV) {
    console.log("[auth-client] fetchProfileRoleForUserId: role resolution", {
      userId,
      role: role ?? null,
    });
  }

  if (!role) {
    return {
      role: null,
      error:
        "No profile found for this account. Ask the Training Unit to complete your setup.",
    };
  }

  return { role, error: null };
}

export async function signInWithPassword(
  payload: SignInPayload,
): Promise<SignInResult> {
  const supabase = createBrowserSupabaseClient();

  if (!supabase) {
    return {
      user: null,
      error: {
        message:
          "Supabase environment variables are not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
      },
    };
  }

  const { data, error } = await supabase.auth.signInWithPassword(payload);
  return { user: data.user ?? null, error };
}

export async function signOut(): Promise<{ error: AuthError | null }> {
  const supabase = createBrowserSupabaseClient();

  if (!supabase) {
    return { error: null };
  }

  const { error } = await supabase.auth.signOut();
  return { error };
}

export type SignUpPayload = {
  email: string;
  password: string;
  fullName: string;
};

export type SignUpResult = {
  user: User | null;
  session: Session | null;
  error: Pick<AuthError, "message"> | null;
};

/**
 * Register with email/password. Supabase may return `session: null` when
 * “Confirm email” is enabled—there is no JWT yet, so client-side inserts into
 * `profiles` usually fail RLS. In that case we skip DB writes here and send
 * the user to `/login?registered=1`; use a DB trigger on `auth.users` to
 * create the profile, or rely on {@link upsertStudentProfile} after first
 * sign-in when a session exists.
 */
export async function signUpWithPassword(
  payload: SignUpPayload,
): Promise<SignUpResult> {
  const supabase = createBrowserSupabaseClient();

  if (!supabase) {
    return {
      user: null,
      session: null,
      error: {
        message:
          "Supabase environment variables are not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
      },
    };
  }

  const { data, error } = await supabase.auth.signUp({
    email: payload.email.trim(),
    password: payload.password,
    options: {
      data: {
        full_name: payload.fullName.trim(),
      },
    },
  });

  return {
    user: data.user ?? null,
    session: data.session ?? null,
    error,
  };
}

/**
 * Idempotent profile row for new students. Uses upsert on `id` so a trigger
 * that already inserted a row will not create duplicates.
 */
export async function upsertStudentProfile(params: {
  userId: string;
  fullName: string;
  email: string;
}): Promise<{ error: string | null }> {
  const supabase = createBrowserSupabaseClient();

  if (!supabase) {
    return { error: "App configuration error. Missing Supabase keys." };
  }

  const row: ProfilesInsert = {
    id: params.userId,
    full_name: params.fullName.trim(),
    email: params.email.trim(),
    role: "student",
  };

  const { error } = await supabase.from("profiles").upsert(row, {
    onConflict: "id",
  });

  if (error) {
    return {
      error:
        "Could not save your profile. Try signing in, or contact the Training Unit if this continues.",
    };
  }

  return { error: null };
}

export function formatSignUpErrorMessage(
  error: Pick<AuthError, "message"> | { message: string } | null | undefined,
): string {
  if (!error?.message) {
    return "Could not create your account. Please try again.";
  }
  const raw = error.message;
  const msg = raw.toLowerCase();
  if (msg.includes("already registered") || msg.includes("already been registered")) {
    return "An account with this email already exists. Try signing in.";
  }
  if (msg.includes("password")) {
    return "Password does not meet requirements. Use at least 6 characters.";
  }
  if (msg.includes("invalid email")) {
    return "Please enter a valid email address.";
  }
  if (msg.includes("network") || msg.includes("fetch")) {
    return "Network error. Check your connection and try again.";
  }
  return raw;
}
