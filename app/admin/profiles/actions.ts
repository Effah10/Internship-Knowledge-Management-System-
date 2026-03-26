"use server";

import { revalidatePath } from "next/cache";
import type { Profile } from "@/lib/types/entities";
import {
  listProfilesForAdmin,
  updateProfileForAdmin,
} from "@/services/profiles";
import type { ProfileWriteInput } from "@/services/profiles.service";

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

