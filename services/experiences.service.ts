import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Experience } from "@/lib/types/entities";

type ExperienceRow = {
  id: string;
  student_name: string | null;
  company_name: string | null;
  role: string | null;
  lessons_learnt: string | null;
  challenges: string | null;
  advice: string | null;
  status: string | null;
  created_at: string;
  updated_at: string;
};

type QueryOptions = {
  throwOnError?: boolean;
};

type MutationResult = {
  data: Experience | null;
  error: Error | null;
};

type DeleteResult = {
  success: boolean;
  error: Error | null;
};

export type ExperienceCreateInput = {
  studentName?: string;
  student_name?: string;
  company?: string;
  companyName?: string;
  company_name?: string;
  role?: string;
  lessonsLearnt?: string;
  lessons_learnt?: string;
  challengesFaced?: string;
  challenges?: string;
  advice?: string;
  status?: string;
};

export type ExperienceUpdateInput = Partial<ExperienceCreateInput>;

function toError(error: unknown, fallbackMessage: string) {
  return error instanceof Error ? error : new Error(fallbackMessage);
}

function mapExperience(row: ExperienceRow): Experience {
  return {
    id: row.id,
    studentName: row.student_name ?? "Anonymous Student",
    company: row.company_name ?? "Unknown Company",
    role: row.role ?? "Intern",
    lessonsLearnt: row.lessons_learnt ?? "No lessons recorded.",
    challengesFaced: row.challenges ?? "No challenges recorded.",
    advice: row.advice ?? "No advice shared.",
  };
}

function mapCreatePayload(input: ExperienceCreateInput) {
  return {
    student_name: input.student_name ?? input.studentName ?? "",
    company_name: input.company_name ?? input.companyName ?? input.company ?? "",
    role: input.role ?? "",
    lessons_learnt: input.lessons_learnt ?? input.lessonsLearnt ?? "",
    challenges: input.challenges ?? input.challengesFaced ?? "",
    advice: input.advice ?? "",
    status: input.status ?? "published",
  };
}

function mapUpdatePayload(input: ExperienceUpdateInput) {
  return {
    student_name: input.student_name ?? input.studentName,
    company_name: input.company_name ?? input.companyName ?? input.company,
    role: input.role,
    lessons_learnt: input.lessons_learnt ?? input.lessonsLearnt,
    challenges: input.challenges ?? input.challengesFaced,
    advice: input.advice,
    status: input.status,
    updated_at: new Date().toISOString(),
  };
}

function sortExperiences(items: Experience[]) {
  return [...items].sort((left, right) =>
    left.studentName.localeCompare(right.studentName),
  );
}

function handleQueryError(error: unknown, options?: QueryOptions): [] {
  const normalizedError = toError(error, "Experiences query failed.");
  console.error("[experiences.service] Query failed:", normalizedError);

  if (options?.throwOnError) {
    throw normalizedError;
  }

  return [];
}

export async function getAllExperiences(options?: QueryOptions) {
  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error("Supabase is not configured for experiences.");
    }

    const { data, error } = await supabase
      .from("experiences")
      .select(
        "id, student_name, company_name, role, lessons_learnt, challenges, advice, status, created_at, updated_at",
      )
      .eq("status", "published")
      .order("created_at", { ascending: false });
    const rows = (data ?? []) as ExperienceRow[];

    if (error) {
      throw error;
    }

    return sortExperiences(rows.map(mapExperience));
  } catch (error) {
    return handleQueryError(error, options);
  }
}

export async function getExperienceById(id: string, options?: QueryOptions) {
  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error("Supabase is not configured for experiences.");
    }

    const { data, error } = await supabase
      .from("experiences")
      .select(
        "id, student_name, company_name, role, lessons_learnt, challenges, advice, status, created_at, updated_at",
      )
      .eq("id", id)
      .single();
    const row = data as ExperienceRow | null;

    if (error) {
      throw error;
    }

    return row ? mapExperience(row) : null;
  } catch (error) {
    const normalizedError = toError(error, "Experience lookup failed.");
    console.error("[experiences.service] Lookup failed:", normalizedError);

    if (options?.throwOnError) {
      throw normalizedError;
    }

    return null;
  }
}

export async function createExperience(
  payload: ExperienceCreateInput,
): Promise<MutationResult> {
  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error("Supabase is not configured. Experience creation is unavailable.");
    }

    const table = supabase.from("experiences") as any;
    const { data, error } = await table
      .insert(mapCreatePayload(payload))
      .select(
        "id, student_name, company_name, role, lessons_learnt, challenges, advice, status, created_at, updated_at",
      )
      .single();

    if (error) {
      throw error;
    }

    return {
      data: data ? mapExperience(data as ExperienceRow) : null,
      error: null,
    };
  } catch (error) {
    const normalizedError = toError(error, "Experience creation failed.");
    console.error("[experiences.service] Create failed:", normalizedError);

    return {
      data: null,
      error: normalizedError,
    };
  }
}

export async function updateExperience(
  id: string,
  payload: ExperienceUpdateInput,
): Promise<MutationResult> {
  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error("Supabase is not configured. Experience updates are unavailable.");
    }

    const table = supabase.from("experiences") as any;
    const { data, error } = await table
      .update(mapUpdatePayload(payload))
      .eq("id", id)
      .select(
        "id, student_name, company_name, role, lessons_learnt, challenges, advice, status, created_at, updated_at",
      )
      .single();

    if (error) {
      throw error;
    }

    return {
      data: data ? mapExperience(data as ExperienceRow) : null,
      error: null,
    };
  } catch (error) {
    const normalizedError = toError(error, "Experience update failed.");
    console.error("[experiences.service] Update failed:", normalizedError);

    return {
      data: null,
      error: normalizedError,
    };
  }
}

export async function deleteExperience(id: string): Promise<DeleteResult> {
  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error("Supabase is not configured. Experience deletion is unavailable.");
    }

    const table = supabase.from("experiences") as any;
    const { error } = await table.delete().eq("id", id);

    if (error) {
      throw error;
    }

    return {
      success: true,
      error: null,
    };
  } catch (error) {
    const normalizedError = toError(error, "Experience deletion failed.");
    console.error("[experiences.service] Delete failed:", normalizedError);

    return {
      success: false,
      error: normalizedError,
    };
  }
}
