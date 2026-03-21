import type { AuthError, User } from "@supabase/supabase-js";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type { UserRole } from "@/lib/types/entities";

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
    return { error: null };
  }

  const { error } = await supabase.auth.signOut();
  return { error };
}

export function resolvePostLoginPath(role: UserRole) {
  return role === "admin" ? "/admin" : "/knowledge-base";
}
