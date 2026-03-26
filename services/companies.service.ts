import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Company } from "@/lib/types/entities";

type CompanyRow = {
  id: string;
  name: string;
  industry: string;
  location: string;
  contact_info: string;
  notes: string;
  previous_acceptance: unknown;
  created_at: string;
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

export type CompanyWriteInput = {
  name: string;
  industry: string;
  location: string;
  contactInfo: string;
  notes: string;
  previousAcceptance: boolean;
};

export type CompaniesListResult = {
  companies: Company[];
  error: string | null;
};

const IS_DEV = process.env.NODE_ENV === "development";

function toError(error: unknown, fallbackMessage: string) {
  if (error instanceof Error) {
    return error;
  }
  if (
    error &&
    typeof error === "object" &&
    "message" in error &&
    typeof (error as { message: unknown }).message === "string"
  ) {
    return new Error((error as { message: string }).message);
  }
  return new Error(fallbackMessage);
}

function normalizeCompanyError(error: unknown): Error {
  const message = toError(error, "Company operation failed.").message.toLowerCase();
  if (message.includes("row-level security") || message.includes("permission denied")) {
    return new Error("Permission denied by row-level security for companies.");
  }
  return toError(error, "Company operation failed.");
}

function handleQueryError(error: unknown, options?: QueryOptions): [] {
  const normalizedError = toError(error, "Companies query failed.");
  console.error("[companies.service] Query failed:", normalizedError);

  if (options?.throwOnError) {
    throw normalizedError;
  }

  return [];
}

function previousAcceptanceLabel(value: unknown) {
  if (value === true) return "Yes";
  if (value === false) return "No";
  if (typeof value === "string" && value.trim().length > 0) return value;
  return "Unknown";
}

function mapCompany(row: CompanyRow): Company {
  return {
    id: row.id,
    name: row.name,
    industry: row.industry,
    location: row.location,
    contactInfo: row.contact_info,
    previousInternshipAcceptance: previousAcceptanceLabel(row.previous_acceptance),
    notes: row.notes,
  };
}

function mapCreatePayload(input: CompanyWriteInput) {
  return {
    name: input.name.trim(),
    industry: input.industry.trim(),
    location: input.location.trim(),
    contact_info: input.contactInfo.trim(),
    notes: input.notes.trim(),
    previous_acceptance: Boolean(input.previousAcceptance),
  };
}

function mapUpdatePayload(input: CompanyWriteInput) {
  return {
    name: input.name.trim(),
    industry: input.industry.trim(),
    location: input.location.trim(),
    contact_info: input.contactInfo.trim(),
    notes: input.notes.trim(),
    previous_acceptance: Boolean(input.previousAcceptance),
  };
}

function validateWriteInput(input: CompanyWriteInput): string | null {
  if (!input.name.trim()) return "Name is required.";
  if (!input.industry.trim()) return "Industry is required.";
  if (!input.location.trim()) return "Location is required.";
  if (!input.contactInfo.trim()) return "Contact info is required.";
  if (!input.notes.trim()) return "Notes is required.";
  return null;
}

function sortCompanies(items: Company[]) {
  return [...items].sort((left, right) => left.name.localeCompare(right.name));
}

export async function listCompaniesForAdmin(): Promise<CompaniesListResult> {
  try {
    const companies = await getAllCompanies({ throwOnError: true });
    return { companies, error: null };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load companies.";
    return { companies: [], error: message };
  }
}

export async function getAllCompanies(options?: QueryOptions) {
  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error("Supabase is not configured for companies.");
    }

    const { data, error } = await supabase
      .from("companies")
      .select("id, name, industry, location, contact_info, notes, previous_acceptance, created_at")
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
      .select("id, name, industry, location, contact_info, notes, previous_acceptance, created_at")
      .eq("id", id.trim())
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
  payload: CompanyWriteInput,
): Promise<MutationResult> {
  const invalid = validateWriteInput(payload);
  if (invalid) {
    return { data: null, error: new Error(invalid) };
  }

  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error("Supabase is not configured. Company creation is unavailable.");
    }

    const insertPayload = mapCreatePayload(payload);
    if (IS_DEV) {
      console.log("[admin-companies-debug] create payload", insertPayload);
    }

    const { data, error } = await supabase
      .from("companies")
      .insert(insertPayload)
      .select("id, name, industry, location, contact_info, notes, previous_acceptance, created_at")
      .single();

    if (IS_DEV) {
      console.log("[admin-companies-debug] create raw response", { data, error });
    }

    if (error) {
      throw error;
    }

    return {
      data: data ? mapCompany(data as CompanyRow) : null,
      error: null,
    };
  } catch (error) {
    const normalizedError = normalizeCompanyError(error);
    console.error("[companies.service] Create failed:", normalizedError);

    return {
      data: null,
      error: normalizedError,
    };
  }
}

export async function updateCompany(
  id: string,
  payload: CompanyWriteInput,
): Promise<MutationResult> {
  const invalid = validateWriteInput(payload);
  if (invalid) {
    return { data: null, error: new Error(invalid) };
  }

  const companyId = id.trim();
  if (!companyId) {
    return { data: null, error: new Error("Company id is required.") };
  }

  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error("Supabase is not configured. Company updates are unavailable.");
    }

    const updatePayload = mapUpdatePayload(payload);
    if (IS_DEV) {
      console.log("[admin-companies-debug] update payload", {
        companyId,
        payload: updatePayload,
      });
    }

    const { data, error } = await supabase
      .from("companies")
      .update(updatePayload)
      .eq("id", companyId)
      .select("id, name, industry, location, contact_info, notes, previous_acceptance, created_at")
      .single();

    if (IS_DEV) {
      console.log("[admin-companies-debug] update raw response", {
        companyId,
        data,
        error,
      });
    }

    if (error) {
      throw error;
    }

    return {
      data: data ? mapCompany(data as CompanyRow) : null,
      error: null,
    };
  } catch (error) {
    const normalizedError = normalizeCompanyError(error);
    console.error("[companies.service] Update failed:", normalizedError);

    return {
      data: null,
      error: normalizedError,
    };
  }
}

export async function deleteCompany(id: string): Promise<DeleteResult> {
  const companyId = id.trim();
  if (!companyId) {
    return { success: false, error: new Error("Company id is required.") };
  }

  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error("Supabase is not configured. Company deletion is unavailable.");
    }

    if (IS_DEV) {
      console.log("[admin-companies-debug] delete id", { companyId });
    }

    const { data, error } = await supabase
      .from("companies")
      .delete()
      .eq("id", companyId)
      .select("id");

    if (IS_DEV) {
      console.log("[admin-companies-debug] delete raw response", {
        companyId,
        data,
        error,
      });
    }

    if (error) {
      throw error;
    }

    if (!data?.length) {
      throw new Error("No company row was deleted.");
    }

    return {
      success: true,
      error: null,
    };
  } catch (error) {
    const normalizedError = normalizeCompanyError(error);
    console.error("[companies.service] Delete failed:", normalizedError);

    return {
      success: false,
      error: normalizedError,
    };
  }
}
