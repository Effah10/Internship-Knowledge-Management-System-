import { redirect } from "next/navigation";
import { getCurrentProfile, getCurrentUser } from "@/services/auth-server";

export type StudentRouteGate =
  | { kind: "student"; userId: string }
  | { kind: "admin" };

/**
 * For student-only routes: redirects guests; returns admin vs student for split UI.
 */
export async function requireStudentRoute(): Promise<StudentRouteGate> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?authError=no_user");
  }

  const profile = await getCurrentProfile({ userId: user.id });
  if (!profile) {
    redirect("/login?authError=profile_missing");
  }

  if (profile.role === "admin") {
    return { kind: "admin" };
  }

  return { kind: "student", userId: user.id };
}
