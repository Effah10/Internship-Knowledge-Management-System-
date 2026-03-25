import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types";
import type { Company } from "@/lib/types/entities";

/** Raw row from PostgREST — supports both current schema and legacy column names. */
type CompanyRowRaw = Record<string, unknown>;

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

function mapCompany(row: CompanyRowRaw): Company {
  const id = String(row.id ?? "");
  const name = String(row.name ?? "");
  const industry =
    typeof row.industry === "string" && row.industry.length > 0
      ? row.industry
      : "Unspecified Industry";
  const location =
    typeof row.location === "string" && row.location.length > 0
      ? row.location
      : "Unspecified Location";
  const previousInternshipAcceptance =
    pickString(row, [
      "previous_internship_acceptance",
      "previous_acceptance",
    ]) ?? "Not specified";
  const notes =
    pickString(row, ["notes", "contact_info"]) ?? "No notes available.";

  return {
    id,
    name,
    industry,
    location,
    previousInternshipAcceptance,
    notes,
  };
}

function pickString(
  row: CompanyRowRaw,
  keys: string[],
): string | null {
  for (const key of keys) {
    const v = row[key];
    if (typeof v === "string" && v.length > 0) {
      return v;
    }
  }
  return null;
}

function mapCreatePayload(
  input: CompanyCreateInput,
): Database["public"]["Tables"]["companies"]["Insert"] {
  return {
    name: input.name,
    industry: input.industry ?? "",
    location: input.location ?? "",
    notes: input.notes ?? "",
    previous_internship_acceptance:
      input.previousInternshipAcceptance ?? "",
    published: true,
  };
}

function mapUpdatePayload(
  input: CompanyUpdateInput,
): Database["public"]["Tables"]["companies"]["Update"] {
  return {
    name: input.name,
    industry: input.industry,
    location: input.location,
    notes: input.notes,
    previous_internship_acceptance: input.previousInternshipAcceptance,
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
      .select("*")
      .order("name", { ascending: true });
    const rows = (data ?? []) as CompanyRowRaw[];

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
        "id, name, industry, location, notes, previous_internship_acceptance, published, created_at",
      )
      .eq("id", id)
      .single();
    const row = data as CompanyRowRaw | null;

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

    const { data, error } = await supabase
      .from("companies")
      .insert(mapCreatePayload(payload))
      .select("*")
      .single();

    if (error) {
      throw error;
    }

    return {
      data: data ? mapCompany(data as CompanyRowRaw) : null,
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

    const { data, error } = await supabase
      .from("companies")
      .update(mapUpdatePayload(payload))
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      throw error;
    }

    return {
      data: data ? mapCompany(data as CompanyRowRaw) : null,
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

    const { error } = await supabase.from("companies").delete().eq("id", id);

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
