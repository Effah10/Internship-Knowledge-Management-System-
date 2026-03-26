"use server";

import { revalidatePath } from "next/cache";
import type { Company } from "@/lib/types/entities";
import {
  createCompany,
  deleteCompany,
  listCompaniesForAdmin,
  updateCompany,
} from "@/services/companies";
import type { CompanyWriteInput } from "@/services/companies.service";

function revalidateCompanySurfaces() {
  revalidatePath("/admin/companies");
  revalidatePath("/admin");
  revalidatePath("/companies");
}

async function companiesAfterMutation(): Promise<{
  companies: Company[] | null;
  warning?: string;
}> {
  const { companies, error } = await listCompaniesForAdmin();
  if (error) {
    return {
      companies: null,
      warning: `Saved in Supabase, but company list reload failed: ${error}`,
    };
  }
  return { companies };
}

export async function createCompanyAction(input: CompanyWriteInput) {
  const { error } = await createCompany(input);
  if (error) {
    return {
      ok: false as const,
      message: error.message,
      companies: [] as Company[],
    };
  }

  revalidateCompanySurfaces();
  const { companies, warning } = await companiesAfterMutation();
  return {
    ok: true as const,
    companies,
    ...(warning ? { warning } : {}),
  };
}

export async function updateCompanyAction(id: string, input: CompanyWriteInput) {
  const { error } = await updateCompany(id, input);
  if (error) {
    return {
      ok: false as const,
      message: error.message,
      companies: [] as Company[],
    };
  }

  revalidateCompanySurfaces();
  const { companies, warning } = await companiesAfterMutation();
  return {
    ok: true as const,
    companies,
    ...(warning ? { warning } : {}),
  };
}

export async function deleteCompanyAction(id: string) {
  const { success, error } = await deleteCompany(id);
  if (!success || error) {
    return {
      ok: false as const,
      message: error?.message ?? "Could not delete company.",
      companies: [] as Company[],
    };
  }

  revalidateCompanySurfaces();
  const { companies, warning } = await companiesAfterMutation();
  return {
    ok: true as const,
    companies,
    ...(warning ? { warning } : {}),
  };
}

