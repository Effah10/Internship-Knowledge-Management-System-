import { CompaniesClientPage } from "@/app/companies/companies-client";
import { getCompanies } from "@/lib/services/content";

export default async function CompaniesPage() {
  const companies = await getCompanies();
  return <CompaniesClientPage companies={companies} />;
}
