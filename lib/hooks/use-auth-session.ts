"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { fetchProfileRoleForUserId, signOut } from "@/services/auth";
import type { UserRole } from "@/lib/types/entities";

export function useAuthSession() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<UserRole | null>(null);
  const requestIdRef = useRef(0);

  const syncSessionState = useCallback(async (nextUser: User | null) => {
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    setUser(nextUser);

    if (!nextUser) {
      setRole(null);
      setLoading(false);
      return;
    }

    const { role: nextRole } = await fetchProfileRoleForUserId(nextUser.id);
    if (requestId !== requestIdRef.current) {
      return;
    }
    setRole(nextRole);
    setLoading(false);
  }, []);

  useEffect(() => {
    const supabase = createBrowserSupabaseClient();

    if (!supabase) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    void supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!cancelled) {
        await syncSessionState(session?.user ?? null);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      void syncSessionState(session?.user ?? null);
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [syncSessionState]);

  const logout = useCallback(async () => {
    await signOut();
    router.push("/");
    router.refresh();
  }, [router]);

  return {
    user,
    role,
    loading,
    isAuthenticated: Boolean(user),
    logout,
  };
}
