"use server";

import { revalidatePath } from "next/cache";
import type { Profile } from "@/lib/types/entities";
import {
  createUserForAdmin,
  listProfilesForAdmin,
  updateProfileForAdmin,
} from "@/services/profiles";
import { resolveAdminAccessState } from "@/services/auth-server";
import type {
  CreateUserAdminInput,
  ProfileWriteInput,
} from "@/services/profiles.service";

function revalidateProfileSurfaces() {
  revalidatePath("/admin/profiles");
  revalidatePath("/admin");
}

async function profilesAfterMutation(): Promise<{
  profiles: Profile[] | null;
  warning?: string;
}> {
  const { profiles, error } = await listProfilesForAdmin();
  if (error) {
    return {
      profiles: null,
      warning: `Saved in Supabase, but profiles list reload failed: ${error}`,
    };
  }
  return { profiles };
}

export async function updateProfileAdminAction(
  id: string,
  input: ProfileWriteInput,
) {
  const access = await resolveAdminAccessState();
  if (!access.ok) {
    return {
      ok: false as const,
      message: "Unauthorized: admin access required.",
      profiles: [] as Profile[],
    };
  }

  const { error } = await updateProfileForAdmin(id, input);
  if (error) {
    return {
      ok: false as const,
      message: error.message,
      profiles: [] as Profile[],
    };
  }

  revalidateProfileSurfaces();
  const { profiles, warning } = await profilesAfterMutation();
  return {
    ok: true as const,
    profiles,
    ...(warning ? { warning } : {}),
  };
}

export async function createProfileUserAdminAction(input: CreateUserAdminInput) {
  const access = await resolveAdminAccessState();
  if (!access.ok) {
    return {
      ok: false as const,
      message: "Unauthorized: admin access required.",
      profiles: [] as Profile[],
    };
  }

  const { error } = await createUserForAdmin(input);
  if (error) {
    return {
      ok: false as const,
      message: error.message,
      profiles: [] as Profile[],
    };
  }

  revalidateProfileSurfaces();
  const { profiles, warning } = await profilesAfterMutation();
  return {
    ok: true as const,
    profiles,
    ...(warning ? { warning } : {}),
  };
}

