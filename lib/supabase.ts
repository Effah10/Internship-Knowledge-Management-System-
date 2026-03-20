import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  hasSupabaseBrowserEnv,
  hasSupabaseServiceEnv,
  supabaseEnv,
} from "@/lib/supabase/config";
import type { Database } from "@/lib/supabase/types";

let browserClient: SupabaseClient<Database> | null = null;

export function createBrowserSupabaseClient() {
  if (!hasSupabaseBrowserEnv()) {
    return null;
  }

  if (!browserClient) {
    browserClient = createClient<Database>(
      supabaseEnv.url,
      supabaseEnv.anonKey,
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      },
    );
  }

  return browserClient;
}

export function createServerSupabaseClient() {
  if (!hasSupabaseBrowserEnv()) {
    return null;
  }

  return createClient<Database>(supabaseEnv.url, supabaseEnv.anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export function createAdminSupabaseClient() {
  if (!hasSupabaseServiceEnv()) {
    return null;
  }

  return createClient<Database>(supabaseEnv.url, supabaseEnv.serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
