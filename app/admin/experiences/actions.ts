"use server";

import { revalidatePath } from "next/cache";
import type { Experience } from "@/lib/types/entities";
import {
  createExperience,
  deleteExperience,
  listExperiencesForAdmin,
  updateExperienceStatus,
  updateExperience,
} from "@/services/experiences";
import type { ExperienceWriteInput } from "@/services/experiences.service";

function revalidateExperienceSurfaces() {
  revalidatePath("/admin/experiences");
  revalidatePath("/admin");
  revalidatePath("/experiences");
}

async function experiencesAfterMutation(): Promise<{
  experiences: Experience[] | null;
  warning?: string;
}> {
  const { experiences, error } = await listExperiencesForAdmin();
  if (error) {
    return {
      experiences: null,
      warning: `Saved in Supabase, but experience list reload failed: ${error}`,
    };
  }
  return { experiences };
}

export async function createExperienceAction(input: ExperienceWriteInput) {
  const { error } = await createExperience(input);
  if (error) {
    return {
      ok: false as const,
      message: error.message,
      experiences: [] as Experience[],
    };
  }

  revalidateExperienceSurfaces();
  const { experiences, warning } = await experiencesAfterMutation();
  return {
    ok: true as const,
    experiences,
    ...(warning ? { warning } : {}),
  };
}

export async function updateExperienceAction(
  id: string,
  input: ExperienceWriteInput,
) {
  const { error } = await updateExperience(id, input);
  if (error) {
    return {
      ok: false as const,
      message: error.message,
      experiences: [] as Experience[],
    };
  }

  revalidateExperienceSurfaces();
  const { experiences, warning } = await experiencesAfterMutation();
  return {
    ok: true as const,
    experiences,
    ...(warning ? { warning } : {}),
  };
}

export async function deleteExperienceAction(id: string) {
  const { success, error } = await deleteExperience(id);
  if (!success || error) {
    return {
      ok: false as const,
      message: error?.message ?? "Could not delete experience.",
      experiences: [] as Experience[],
    };
  }

  revalidateExperienceSurfaces();
  const { experiences, warning } = await experiencesAfterMutation();
  return {
    ok: true as const,
    experiences,
    ...(warning ? { warning } : {}),
  };
}

export async function updateExperienceStatusAction(
  id: string,
  status: "draft" | "published" | "archived",
) {
  const { error } = await updateExperienceStatus(id, status);
  if (error) {
    return {
      ok: false as const,
      message: error.message,
      experiences: [] as Experience[],
    };
  }

  revalidateExperienceSurfaces();
  const { experiences, warning } = await experiencesAfterMutation();
  return {
    ok: true as const,
    experiences,
    ...(warning ? { warning } : {}),
  };
}

