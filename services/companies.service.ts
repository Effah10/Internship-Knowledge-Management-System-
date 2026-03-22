import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Company } from "@/lib/types/entities";

type CompanyRow = {
  id: string;
  name: string;
  industry: string | null;
  location: string | null;
  contact_info: string | null;
  notes: string | null;
  previous_acceptance: string | null;
  created_at: string;
  updated_at: string;
};

type QueryOptions = {
  throwOnError?: boolean;
};

type MutationResult = {
  data: Company | null;
  error: Error | null;
};

type DeleteResult = {
  success: boolean;
  error: Error | null;
};

export type CompanyCreateInput = {
  name: string;
  industry?: string;
  location?: string;
  contactInfo?: string;
  notes?: string;
  previousInternshipAcceptance?: string;
};

export type CompanyUpdateInput = Partial<CompanyCreateInput>;

function toError(error: unknown, fallbackMessage: string) {
  return error instanceof Error ? error : new Error(fallbackMessage);
}

function mapCompany(row: CompanyRow): Company {
  return {
    id: row.id,
    name: row.name,
    industry: row.industry ?? "Unspecified Industry",
    location: row.location ?? "Unspecified Location",
    previousInternshipAcceptance:
      row.previous_acceptance ?? "Not specified",
    notes: row.notes ?? row.contact_info ?? "No notes available.",
  };
}

function mapCreatePayload(input: CompanyCreateInput) {
  return {
    name: input.name,
    industry: input.industry ?? "",
    location: input.location ?? "",
    contact_info: input.contactInfo ?? null,
    notes: input.notes ?? null,
    previous_acceptance: input.previousInternshipAcceptance ?? null,
  };
}

function mapUpdatePayload(input: CompanyUpdateInput) {
  return {
    name: input.name,
    industry: input.industry,
    location: input.location,
    contact_info: input.contactInfo,
    notes: input.notes,
    previous_acceptance: input.previousInternshipAcceptance,
    updated_at: new Date().toISOString(),
  };
}

function sortCompanies(items: Company[]) {
  return [...items].sort((left, right) => left.name.localeCompare(right.name));
}

function handleQueryError(error: unknown, options?: QueryOptions): [] {
  const normalizedError = toError(error, "Companies query failed.");
  console.error("[companies.service] Query failed:", normalizedError);

  if (options?.throwOnError) {
    throw normalizedError;
  }

  return [];
}

export async function getAllCompanies(options?: QueryOptions) {
  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error("Supabase is not configured for companies.");
    }

    const { data, error } = await supabase
      .from("companies")
      .select(
        "id, name, industry, location, contact_info, notes, previous_acceptance, created_at, updated_at",
      )
      .order("name", { ascending: true });
    const rows = (data ?? []) as CompanyRow[];

    if (error) {
      throw error;
    }

    return sortCompanies(rows.map(mapCompany));
  } catch (error) {
    return handleQueryError(error, options);
  }
}

export async function getCompanyById(id: string, options?: QueryOptions) {
  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error("Supabase is not configured for companies.");
    }

    const { data, error } = await supabase
      .from("companies")
      .select(
        "id, name, industry, location, contact_info, notes, previous_acceptance, created_at, updated_at",
      )
      .eq("id", id)
      .single();
    const row = data as CompanyRow | null;

    if (error) {
      throw error;
    }

    return row ? mapCompany(row) : null;
  } catch (error) {
    const normalizedError = toError(error, "Company lookup failed.");
    console.error("[companies.service] Lookup failed:", normalizedError);

    if (options?.throwOnError) {
      throw normalizedError;
    }

    return null;
  }
}

export async function createCompany(
  payload: CompanyCreateInput,
): Promise<MutationResult> {
  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error("Supabase is not configured. Company creation is unavailable.");
    }

    const table = supabase.from("companies") as any;
    const { data, error } = await table
      .insert(mapCreatePayload(payload))
      .select(
        "id, name, industry, location, contact_info, notes, previous_acceptance, created_at, updated_at",
      )
      .single();

    if (error) {
      throw error;
    }

    return {
      data: data ? mapCompany(data as CompanyRow) : null,
      error: null,
    };
  } catch (error) {
    const normalizedError = toError(error, "Company creation failed.");
    console.error("[companies.service] Create failed:", normalizedError);

    return {
      data: null,
      error: normalizedError,
    };
  }
}

export async function updateCompany(
  id: string,
  payload: CompanyUpdateInput,
): Promise<MutationResult> {
  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error("Supabase is not configured. Company updates are unavailable.");
    }

    const table = supabase.from("companies") as any;
    const { data, error } = await table
      .update(mapUpdatePayload(payload))
      .eq("id", id)
      .select(
        "id, name, industry, location, contact_info, notes, previous_acceptance, created_at, updated_at",
      )
      .single();

    if (error) {
      throw error;
    }

    return {
      data: data ? mapCompany(data as CompanyRow) : null,
      error: null,
    };
  } catch (error) {
    const normalizedError = toError(error, "Company update failed.");
    console.error("[companies.service] Update failed:", normalizedError);

    return {
      data: null,
      error: normalizedError,
    };
  }
}

export async function deleteCompany(id: string): Promise<DeleteResult> {
  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error("Supabase is not configured. Company deletion is unavailable.");
    }

    const table = supabase.from("companies") as any;
    const { error } = await table.delete().eq("id", id);

    if (error) {
      throw error;
    }

    return {
      success: true,
      error: null,
    };
  } catch (error) {
    const normalizedError = toError(error, "Company deletion failed.");
    console.error("[companies.service] Delete failed:", normalizedError);

    return {
      success: false,
      error: normalizedError,
    };
  }
}
