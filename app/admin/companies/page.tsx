import { AdminCompaniesClient } from "@/app/admin/companies/admin-companies-client";
import { listCompaniesForAdmin } from "@/services/companies";

export const dynamic = "force-dynamic";

export default async function AdminCompaniesPage() {
  const { companies, error } = await listCompaniesForAdmin();

  return <AdminCompaniesClient initialCompanies={companies} fetchError={error} />;
}
