import { redirect } from "next/navigation";
import { getCurrentProfile, getCurrentUser } from "@/services/auth-server";

export async function requireAuthenticatedUser(options?: { redirectTo?: string }) {
  const user = await getCurrentUser();

  if (!user) {
    redirect(options?.redirectTo ?? "/login");
  }

  return user;
}

export async function requireAdminUser(options?: { redirectTo?: string }) {
  await requireAuthenticatedUser(options);
  const profile = await getCurrentProfile();

  if (!profile || profile.role !== "admin") {
    redirect(options?.redirectTo ?? "/login");
  }

  return profile;
}

// TODO: Add request-time middleware enforcement once auth cookies and any
// public/admin route exclusions are finalized for production deployment.
