import { companies as mockCompanies } from "@/data/mock-data";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types";
import type { Company } from "@/lib/types/entities";

type CompanyRow = Database["public"]["Tables"]["companies"]["Row"];
type CompanyInsert = Database["public"]["Tables"]["companies"]["Insert"];
type CompanyUpdate = Database["public"]["Tables"]["companies"]["Update"];

function mapCompany(row: CompanyRow): Company {
  return {
    id: row.id,
    name: row.name,
    industry: row.industry,
    location: row.location,
    previousInternshipAcceptance: row.previous_internship_acceptance,
    notes: row.notes,
  };
}

export async function getAllCompanies() {
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    return mockCompanies;
  }

  const { data, error } = await supabase
    .from("companies")
    .select("*")
    .eq("published", true)
    .order("name");

  if (error || !data) {
    return mockCompanies;
  }

  return data.map(mapCompany);
}

export async function getCompanyById(id: string) {
  const companies = await getAllCompanies();
  return companies.find((company) => company.id === id) ?? null;
}

export async function createCompany(payload: CompanyInsert) {
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    return {
      data: null,
      error: new Error("Supabase is not configured. Company creation is unavailable."),
    };
  }

  const table = supabase.from("companies") as any;
  const { data, error } = await table.insert(payload).select().single();

  return {
    data: data ? mapCompany(data) : null,
    error: error ?? null,
  };
}

export async function updateCompany(id: string, payload: CompanyUpdate) {
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    return {
      data: null,
      error: new Error("Supabase is not configured. Company updates are unavailable."),
    };
  }

  const table = supabase.from("companies") as any;
  const { data, error } = await table.update(payload).eq("id", id).select().single();

  return {
    data: data ? mapCompany(data) : null,
    error: error ?? null,
  };
}

export async function deleteCompany(id: string) {
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    return {
      success: false,
      error: new Error("Supabase is not configured. Company deletion is unavailable."),
    };
  }

  const table = supabase.from("companies") as any;
  const { error } = await table.delete().eq("id", id);
  return { success: !error, error: error ?? null };
}
