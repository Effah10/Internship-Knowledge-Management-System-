import { AdminTemplatesClient } from "@/app/admin/templates/admin-templates-client";
import { listTemplatesForAdmin } from "@/services/templates";

export const dynamic = "force-dynamic";

export default async function AdminTemplatesPage() {
  const { templates, error } = await listTemplatesForAdmin();

  return <AdminTemplatesClient initialTemplates={templates} fetchError={error} />;
}
