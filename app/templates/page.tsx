import type { ResourceTemplate } from "@/lib/types/entities";
import { getAllTemplates } from "@/services/templates.service";
import { TemplatesClientPage } from "@/app/templates/templates-client";

export default async function TemplatesPage() {
  let templates: ResourceTemplate[] = [];

  try {
    templates = await getAllTemplates({ throwOnError: true });
  } catch (error) {
    console.error("[templates.page] Failed to load templates:", error);
  }

  return <TemplatesClientPage templates={templates} />;
}
