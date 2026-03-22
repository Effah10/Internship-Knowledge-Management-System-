import { CompaniesClientPage } from "@/app/companies/companies-client";
import type { Company } from "@/lib/types/entities";
import { getAllCompanies } from "@/services/companies.service";

export default async function CompaniesPage() {
  let companies: Company[] = [];

  try {
    companies = await getAllCompanies({ throwOnError: true });
  } catch (error) {
    console.error("[companies.page] Failed to load companies:", error);
  }

  return <CompaniesClientPage companies={companies} />;
}
