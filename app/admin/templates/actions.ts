"use server";

import { revalidatePath } from "next/cache";
import type { ResourceTemplate } from "@/lib/types/entities";
import {
  createTemplate,
  deleteTemplate,
  listTemplatesForAdmin,
  updateTemplate,
} from "@/services/templates";
import type { TemplateWriteInput } from "@/services/templates.service";

function revalidateTemplateSurfaces() {
  revalidatePath("/admin/templates");
  revalidatePath("/admin");
  revalidatePath("/templates");
}

async function templatesAfterMutation(): Promise<{
  templates: ResourceTemplate[] | null;
  warning?: string;
}> {
  const { templates, error } = await listTemplatesForAdmin();
  if (error) {
    return {
      templates: null,
      warning: `Saved in Supabase, but template list reload failed: ${error}`,
    };
  }
  return { templates };
}

export async function createTemplateAction(input: TemplateWriteInput) {
  const { error } = await createTemplate(input);
  if (error) {
    return {
      ok: false as const,
      message: error.message,
      templates: [] as ResourceTemplate[],
    };
  }

  revalidateTemplateSurfaces();
  const { templates, warning } = await templatesAfterMutation();
  return {
    ok: true as const,
    templates,
    ...(warning ? { warning } : {}),
  };
}

export async function updateTemplateAction(id: string, input: TemplateWriteInput) {
  const { error } = await updateTemplate(id, input);
  if (error) {
    return {
      ok: false as const,
      message: error.message,
      templates: [] as ResourceTemplate[],
    };
  }

  revalidateTemplateSurfaces();
  const { templates, warning } = await templatesAfterMutation();
  return {
    ok: true as const,
    templates,
    ...(warning ? { warning } : {}),
  };
}

export async function deleteTemplateAction(id: string) {
  const { success, error } = await deleteTemplate(id);
  if (!success || error) {
    return {
      ok: false as const,
      message: error?.message ?? "Could not delete template.",
      templates: [] as ResourceTemplate[],
    };
  }

  revalidateTemplateSurfaces();
  const { templates, warning } = await templatesAfterMutation();
  return {
    ok: true as const,
    templates,
    ...(warning ? { warning } : {}),
  };
}

