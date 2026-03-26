import type { ResourceTemplate } from "@/lib/types/entities";
import { getAllTemplates } from "@/services/templates.service";
import { TemplatesClientPage } from "@/app/templates/templates-client";

export const dynamic = "force-dynamic";

export default async function TemplatesPage() {
  let templates: ResourceTemplate[] = [];
  let loadError = false;

  try {
    templates = await getAllTemplates({ throwOnError: true });
  } catch (error) {
    loadError = true;
    if (process.env.NODE_ENV === "development") {
      console.warn("[templates.page] Failed to load templates (handled):", error);
    }
  }

  return <TemplatesClientPage templates={templates} loadError={loadError} />;
}
