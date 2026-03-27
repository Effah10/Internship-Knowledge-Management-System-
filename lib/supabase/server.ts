import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/types";

function getSupabaseServerEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return null;
  }

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
  } catch {
    return null;
  }

  return { url, anonKey };
}

export async function createServerSupabaseClient(): Promise<SupabaseClient<Database> | null> {
  const env = getSupabaseServerEnv();

  if (!env) {
    return null;
  }

  try {
    const cookieStore = await cookies();

    return createServerClient<Database>(env.url, env.anonKey, {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // Server Components can read cookies during rendering but should not
            // fail if they cannot write them. Middleware or route handlers can
            // handle refresh persistence when that is added.
          }
        },
      },
    });
  } catch {
    // Static generation paths such as generateStaticParams() may not have a
    // request cookie scope. Fall back to a plain server client for read-only
    // access so content pages can still prerender.
    try {
      return createClient<Database>(env.url, env.anonKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      });
    } catch {
      return null;
    }
  }
}
