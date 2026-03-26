import { redirect } from "next/navigation";
import { getCurrentUser, resolveAdminAccessState } from "@/services/auth-server";

const IS_DEV = process.env.NODE_ENV === "development";

function withAuthError(redirectTo: string, reason: string) {
  const join = redirectTo.includes("?") ? "&" : "?";
  return `${redirectTo}${join}authError=${encodeURIComponent(reason)}`;
}

export async function requireAuthenticatedUser(options?: { redirectTo?: string }) {
  const user = await getCurrentUser();

  if (!user) {
    redirect(options?.redirectTo ?? "/login");
  }

  return user;
}

export async function requireAdminUser(options?: { redirectTo?: string }) {
  const redirectTo = options?.redirectTo ?? "/login";
  const state = await resolveAdminAccessState();

  if (!state.ok) {
    if (IS_DEV) {
      console.error("[auth-guard] Admin access denied", state);
    }
    redirect(withAuthError(redirectTo, state.reason));
  }

  return state.profile;
}

// TODO: Add request-time middleware enforcement once auth cookies and any
// public/admin route exclusions are finalized for production deployment.
