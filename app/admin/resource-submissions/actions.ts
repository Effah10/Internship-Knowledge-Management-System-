"use server";

import { revalidatePath } from "next/cache";
import {
  approveSubmissionAndPublishToTemplates,
  deleteResourceSubmission,
  listResourceSubmissionsForAdmin,
  type ResourceSubmissionAdminRow,
  updateResourceSubmissionStatus,
} from "@/services/resource-submissions-admin.service";
import { getCurrentProfile, getCurrentUser } from "@/services/auth-server";

async function assertAdmin(): Promise<{ ok: true } | { ok: false; message: string }> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, message: "Not signed in." };
  }
  const profile = await getCurrentProfile({ userId: user.id });
  if (!profile || profile.role !== "admin") {
    return { ok: false, message: "Administrator access required." };
  }
  return { ok: true };
}

function revalidateResourceSubmissionSurfaces() {
  revalidatePath("/admin/resource-submissions");
  revalidatePath("/admin");
  revalidatePath("/student/upload-resource");
  revalidatePath("/templates");
}

async function submissionsAfterMutation(): Promise<{
  submissions: ResourceSubmissionAdminRow[] | null;
  warning?: string;
}> {
  const { submissions, error } = await listResourceSubmissionsForAdmin();
  if (error) {
    return {
      submissions: null,
      warning: `Change saved, but reloading the list failed: ${error}`,
    };
  }
  return { submissions };
}

export async function approveResourceSubmissionAction(id: string) {
  const gate = await assertAdmin();
  if (!gate.ok) {
    return { ok: false as const, message: gate.message, submissions: [] as ResourceSubmissionAdminRow[] };
  }

  const { error } = await approveSubmissionAndPublishToTemplates(id);
  if (error) {
    return {
      ok: false as const,
      message: error.message,
      submissions: [] as ResourceSubmissionAdminRow[],
    };
  }

  revalidateResourceSubmissionSurfaces();
  const { submissions, warning } = await submissionsAfterMutation();
  return {
    ok: true as const,
    submissions: submissions ?? [],
    ...(warning ? { warning } : {}),
  };
}

export async function rejectResourceSubmissionAction(id: string) {
  const gate = await assertAdmin();
  if (!gate.ok) {
    return { ok: false as const, message: gate.message, submissions: [] as ResourceSubmissionAdminRow[] };
  }

  const { error } = await updateResourceSubmissionStatus(id, "rejected");
  if (error) {
    return {
      ok: false as const,
      message: error.message,
      submissions: [] as ResourceSubmissionAdminRow[],
    };
  }

  revalidateResourceSubmissionSurfaces();
  const { submissions, warning } = await submissionsAfterMutation();
  return {
    ok: true as const,
    submissions: submissions ?? [],
    ...(warning ? { warning } : {}),
  };
}

export async function deleteResourceSubmissionAction(id: string) {
  const gate = await assertAdmin();
  if (!gate.ok) {
    return { ok: false as const, message: gate.message, submissions: [] as ResourceSubmissionAdminRow[] };
  }

  const { error } = await deleteResourceSubmission(id);
  if (error) {
    return {
      ok: false as const,
      message: error.message,
      submissions: [] as ResourceSubmissionAdminRow[],
    };
  }

  revalidateResourceSubmissionSurfaces();
  const { submissions, warning } = await submissionsAfterMutation();
  return {
    ok: true as const,
    submissions: submissions ?? [],
    ...(warning ? { warning } : {}),
  };
}
