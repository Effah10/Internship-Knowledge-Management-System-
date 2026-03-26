import { CompaniesClientPage } from "@/app/companies/companies-client";
import type { Company } from "@/lib/types/entities";
import { getAllCompanies } from "@/services/companies.service";

export const dynamic = "force-dynamic";

export default async function CompaniesPage() {
  let companies: Company[] = [];
  let loadError = false;

  try {
    companies = await getAllCompanies({ throwOnError: true });
  } catch (error) {
    loadError = true;
    console.error("[companies.page] Failed to load companies:", error);
  }

  return <CompaniesClientPage companies={companies} loadError={loadError} />;
}
