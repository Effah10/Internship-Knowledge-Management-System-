import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Experience } from "@/lib/types/entities";

type ExperienceRow = {
  id: string;
  student_name: string;
  company_name: string;
  role: string;
  lessons_learnt: string;
  challenges: string;
  advice: string;
  status: string | null;
  created_at: string;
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

export type ExperienceWriteInput = {
  studentName: string;
  companyName: string;
  role: string;
  lessonsLearnt: string;
  challenges: string;
  advice: string;
  status: string;
};

export type ExperiencesListResult = {
  experiences: Experience[];
  error: string | null;
};

const IS_DEV = process.env.NODE_ENV === "development";
const VALID_EXPERIENCE_STATUSES = ["draft", "published", "archived"] as const;
type ValidExperienceStatus = (typeof VALID_EXPERIENCE_STATUSES)[number];

function toError(error: unknown, fallbackMessage: string) {
  if (error instanceof Error) return error;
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

function normalizeExperienceError(error: unknown): Error {
  const message = toError(error, "Experience operation failed.").message.toLowerCase();
  if (message.includes("row-level security") || message.includes("permission denied")) {
    return new Error("Permission denied by row-level security for experiences.");
  }
  return toError(error, "Experience operation failed.");
}

function isValidExperienceStatus(value: string): value is ValidExperienceStatus {
  return (VALID_EXPERIENCE_STATUSES as readonly string[]).includes(value);
}

function normalizeStatus(input: string): ValidExperienceStatus | null {
  const value = input.trim().toLowerCase();
  return isValidExperienceStatus(value) ? value : null;
}

function statusLabel(value: string | null) {
  if (typeof value === "string" && value.trim().length > 0) return value;
  return "draft";
}

function mapExperience(row: ExperienceRow): Experience {
  return {
    id: row.id,
    studentName: row.student_name,
    company: row.company_name,
    role: row.role,
    lessonsLearnt: row.lessons_learnt,
    challengesFaced: row.challenges,
    advice: row.advice,
    status: statusLabel(row.status),
  };
}

function mapCreatePayload(input: ExperienceWriteInput) {
  const status = normalizeStatus(input.status) ?? "draft";
  return {
    student_name: input.studentName.trim(),
    company_name: input.companyName.trim(),
    role: input.role.trim(),
    lessons_learnt: input.lessonsLearnt.trim(),
    challenges: input.challenges.trim(),
    advice: input.advice.trim(),
    status,
  };
}

function mapUpdatePayload(input: ExperienceWriteInput) {
  const status = normalizeStatus(input.status) ?? "draft";
  return {
    student_name: input.studentName.trim(),
    company_name: input.companyName.trim(),
    role: input.role.trim(),
    lessons_learnt: input.lessonsLearnt.trim(),
    challenges: input.challenges.trim(),
    advice: input.advice.trim(),
    status,
  };
}

function validateWriteInput(input: ExperienceWriteInput): string | null {
  if (!input.studentName.trim()) return "Student name is required.";
  if (!input.companyName.trim()) return "Company name is required.";
  if (!input.role.trim()) return "Role is required.";
  if (!input.lessonsLearnt.trim()) return "Lessons learnt is required.";
  if (!input.challenges.trim()) return "Challenges is required.";
  if (!input.advice.trim()) return "Advice is required.";
  const status = normalizeStatus(input.status);
  if (!status) {
    return `Status must be one of: ${VALID_EXPERIENCE_STATUSES.join(", ")}.`;
  }
  return null;
}

function handleQueryError(error: unknown, options?: QueryOptions): [] {
  const normalizedError = toError(error, "Experiences query failed.");
  console.error("[experiences.service] Query failed:", normalizedError);
  if (options?.throwOnError) throw normalizedError;
  return [];
}

export async function listExperiencesForAdmin(): Promise<ExperiencesListResult> {
  try {
    const experiences = await getAllExperiences({ throwOnError: true });
    return { experiences, error: null };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load experiences.";
    return { experiences: [], error: message };
  }
}

export async function getAllExperiences(options?: QueryOptions) {
  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) throw new Error("Supabase is not configured for experiences.");

    const { data, error } = await supabase
      .from("experiences")
      .select("id, student_name, company_name, role, lessons_learnt, challenges, advice, status, created_at")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return (data ?? []).map((row) => mapExperience(row as ExperienceRow));
  } catch (error) {
    return handleQueryError(error, options);
  }
}

export async function getExperienceById(id: string, options?: QueryOptions) {
  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) throw new Error("Supabase is not configured for experiences.");

    const { data, error } = await supabase
      .from("experiences")
      .select("id, student_name, company_name, role, lessons_learnt, challenges, advice, status, created_at")
      .eq("id", id.trim())
      .single();

    if (error) throw error;
    return data ? mapExperience(data as ExperienceRow) : null;
  } catch (error) {
    const normalizedError = toError(error, "Experience lookup failed.");
    console.error("[experiences.service] Lookup failed:", normalizedError);
    if (options?.throwOnError) throw normalizedError;
    return null;
  }
}

export async function createExperience(
  payload: ExperienceWriteInput,
): Promise<MutationResult> {
  const invalid = validateWriteInput(payload);
  if (invalid) return { data: null, error: new Error(invalid) };

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      throw new Error("Supabase is not configured. Experience creation is unavailable.");
    }

    const insertPayload = mapCreatePayload(payload);
    if (IS_DEV) {
      console.log("[admin-experiences-debug] create status submitted", {
        status: insertPayload.status,
      });
      console.log("[admin-experiences-debug] create payload", insertPayload);
    }

    const { data, error } = await supabase
      .from("experiences")
      .insert(insertPayload)
      .select("id, student_name, company_name, role, lessons_learnt, challenges, advice, status, created_at")
      .single();

    if (IS_DEV) {
      console.log("[admin-experiences-debug] create raw response", { data, error });
    }

    if (error) throw error;
    return { data: data ? mapExperience(data as ExperienceRow) : null, error: null };
  } catch (error) {
    const normalizedError = normalizeExperienceError(error);
    console.error("[experiences.service] Create failed:", normalizedError);
    return { data: null, error: normalizedError };
  }
}

export async function updateExperience(
  id: string,
  payload: ExperienceWriteInput,
): Promise<MutationResult> {
  const invalid = validateWriteInput(payload);
  if (invalid) return { data: null, error: new Error(invalid) };

  const experienceId = id.trim();
  if (!experienceId) return { data: null, error: new Error("Experience id is required.") };

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      throw new Error("Supabase is not configured. Experience updates are unavailable.");
    }

    const updatePayload = mapUpdatePayload(payload);
    if (IS_DEV) {
      console.log("[admin-experiences-debug] update status submitted", {
        status: updatePayload.status,
      });
      console.log("[admin-experiences-debug] update payload", {
        experienceId,
        payload: updatePayload,
      });
    }

    const { data, error } = await supabase
      .from("experiences")
      .update(updatePayload)
      .eq("id", experienceId)
      .select("id, student_name, company_name, role, lessons_learnt, challenges, advice, status, created_at")
      .single();

    if (IS_DEV) {
      console.log("[admin-experiences-debug] update raw response", {
        experienceId,
        data,
        error,
      });
    }

    if (error) throw error;
    return { data: data ? mapExperience(data as ExperienceRow) : null, error: null };
  } catch (error) {
    const normalizedError = normalizeExperienceError(error);
    console.error("[experiences.service] Update failed:", normalizedError);
    return { data: null, error: normalizedError };
  }
}

export async function updateExperienceStatus(
  id: string,
  status: string,
): Promise<{ error: Error | null }> {
  const experienceId = id.trim();
  if (!experienceId) return { error: new Error("Experience id is required.") };

  const normalizedStatus = normalizeStatus(status);
  if (!normalizedStatus) {
    return {
      error: new Error(
        `Status must be one of: ${VALID_EXPERIENCE_STATUSES.join(", ")}.`,
      ),
    };
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      throw new Error("Supabase is not configured. Experience updates are unavailable.");
    }

    const { error } = await supabase
      .from("experiences")
      .update({ status: normalizedStatus })
      .eq("id", experienceId);

    if (error) throw error;
    return { error: null };
  } catch (error) {
    const normalizedError = normalizeExperienceError(error);
    console.error("[experiences.service] Status update failed:", normalizedError);
    return { error: normalizedError };
  }
}

export async function deleteExperience(id: string): Promise<DeleteResult> {
  const experienceId = id.trim();
  if (!experienceId) return { success: false, error: new Error("Experience id is required.") };

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      throw new Error("Supabase is not configured. Experience deletion is unavailable.");
    }

    if (IS_DEV) {
      console.log("[admin-experiences-debug] delete id", { experienceId });
    }

    const { data, error } = await supabase
      .from("experiences")
      .delete()
      .eq("id", experienceId)
      .select("id");

    if (IS_DEV) {
      console.log("[admin-experiences-debug] delete raw response", {
        experienceId,
        data,
        error,
      });
    }

    if (error) throw error;
    if (!data?.length) throw new Error("No experience row was deleted.");
    return { success: true, error: null };
  } catch (error) {
    const normalizedError = normalizeExperienceError(error);
    console.error("[experiences.service] Delete failed:", normalizedError);
    return { success: false, error: normalizedError };
  }
}
