import type { AuthError, User } from "@supabase/supabase-js";
import { createBrowserSupabaseClient, createServerSupabaseClient } from "@/lib/supabase";
import type { UserRole } from "@/data/mock-data";

export type AuthProfile = {
  id: string;
  fullName: string | null;
  number: string | null;
  className: string | null;
  yearGroup: string | null;
  role: UserRole;
};

export type SignInPayload = {
  email: string;
  password: string;
};

export async function signInWithPassword(payload: SignInPayload) {
  const supabase = createBrowserSupabaseClient();

  if (!supabase) {
    return {
      user: null as User | null,
      error: {
        message:
          "Supabase environment variables are not configured yet. Demo routing can still be used.",
      } as Pick<AuthError, "message">,
    };
  }

  const { data, error } = await supabase.auth.signInWithPassword(payload);
  return { user: data.user, error };
}

export async function signOut() {
  const supabase = createBrowserSupabaseClient();

  if (!supabase) {
    return;
  }

  await supabase.auth.signOut();
}

export async function getCurrentUser() {
  const supabase = createServerSupabaseClient();

  if (!supabase) {
    return null;
  }

  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}

export async function getCurrentProfile(): Promise<AuthProfile | null> {
  const user = await getCurrentUser();
  const supabase = createServerSupabaseClient();

  if (!user || !supabase) {
    return null;
  }

  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (!data) {
    return null;
  }

  return {
    id: data.id,
    fullName: data.full_name,
    number: data.number,
    className: data.class_name,
    yearGroup: data.year_group,
    role: data.role,
  };
}

export function resolvePostLoginPath(role: UserRole) {
  return role === "admin" ? "/admin" : "/knowledge-base";
}
