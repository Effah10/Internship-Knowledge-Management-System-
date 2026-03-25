import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types";
import type { Experience } from "@/lib/types/entities";

/** Raw row — supports current schema and legacy column names (e.g. company_name, status). */
type ExperienceRowRaw = Record<string, unknown>;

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

function mapExperience(row: ExperienceRowRaw): Experience {
  const id = String(row.id ?? "");
  const studentName =
    typeof row.student_name === "string" && row.student_name.length > 0
      ? row.student_name
      : "Anonymous Student";
  const company =
    pickString(row, ["company", "company_name"]) ?? "Unknown Company";
  const role =
    typeof row.role === "string" && row.role.length > 0
      ? row.role
      : "Intern";
  const lessonsLearnt =
    typeof row.lessons_learnt === "string" && row.lessons_learnt.length > 0
      ? row.lessons_learnt
      : "No lessons recorded.";
  const challengesFaced =
    pickString(row, ["challenges_faced", "challenges"]) ??
    "No challenges recorded.";
  const advice =
    typeof row.advice === "string" && row.advice.length > 0
      ? row.advice
      : "No advice shared.";

  return {
    id,
    studentName,
    company,
    role,
    lessonsLearnt,
    challengesFaced,
    advice,
  };
}

function pickString(
  row: ExperienceRowRaw,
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

/** Published flag or legacy `status = 'published'`. */
function isExperienceVisible(row: ExperienceRowRaw): boolean {
  if (typeof row.published === "boolean") {
    return row.published;
  }
  if (typeof row.status === "string") {
    return row.status === "published";
  }
  return true;
}

function sortExperiencesByDate(rows: ExperienceRowRaw[]): ExperienceRowRaw[] {
  return [...rows].sort((a, b) => {
    const da = String(
      a.created_at ?? a.updated_at ?? "",
    );
    const db = String(
      b.created_at ?? b.updated_at ?? "",
    );
    return db.localeCompare(da);
  });
}

function mapCreatePayload(
  input: ExperienceCreateInput,
): Database["public"]["Tables"]["experiences"]["Insert"] {
  return {
    student_name: input.student_name ?? input.studentName ?? "",
    company: input.company_name ?? input.companyName ?? input.company ?? "",
    role: input.role ?? "",
    lessons_learnt: input.lessons_learnt ?? input.lessonsLearnt ?? "",
    challenges_faced: input.challenges ?? input.challengesFaced ?? "",
    advice: input.advice ?? "",
    published: true,
  };
}

function mapUpdatePayload(
  input: ExperienceUpdateInput,
): Database["public"]["Tables"]["experiences"]["Update"] {
  return {
    student_name: input.student_name ?? input.studentName,
    company: input.company_name ?? input.companyName ?? input.company,
    role: input.role,
    lessons_learnt: input.lessons_learnt ?? input.lessonsLearnt,
    challenges_faced: input.challenges ?? input.challengesFaced,
    advice: input.advice,
    published: input.status === "published" ? true : undefined,
  };
}

function sortExperiencesDisplay(items: Experience[]) {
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

    const { data, error } = await supabase.from("experiences").select("*");

    if (error) {
      throw error;
    }

    const raw = (data ?? []) as ExperienceRowRaw[];
    const visible = sortExperiencesByDate(raw.filter(isExperienceVisible));

    return sortExperiencesDisplay(visible.map(mapExperience));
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
      .select("*")
      .eq("id", id)
      .single();
    const row = data as ExperienceRowRaw | null;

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

    const { data, error } = await supabase
      .from("experiences")
      .insert(mapCreatePayload(payload))
      .select("*")
      .single();

    if (error) {
      throw error;
    }

    return {
      data: data ? mapExperience(data as ExperienceRowRaw) : null,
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

    const { data, error } = await supabase
      .from("experiences")
      .update(mapUpdatePayload(payload))
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      throw error;
    }

    return {
      data: data ? mapExperience(data as ExperienceRowRaw) : null,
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

    const { error } = await supabase.from("experiences").delete().eq("id", id);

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
