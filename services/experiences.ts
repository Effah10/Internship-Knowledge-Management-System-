import { experiences as mockExperiences } from "@/data/mock-data";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types";
import type { Experience } from "@/lib/types/entities";

type ExperienceRow = Database["public"]["Tables"]["experiences"]["Row"];
type ExperienceInsert = Database["public"]["Tables"]["experiences"]["Insert"];
type ExperienceUpdate = Database["public"]["Tables"]["experiences"]["Update"];

function mapExperience(row: ExperienceRow): Experience {
  return {
    id: row.id,
    studentName: row.student_name,
    company: row.company,
    role: row.role,
    lessonsLearnt: row.lessons_learnt,
    challengesFaced: row.challenges_faced,
    advice: row.advice,
  };
}

export async function getAllExperiences() {
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    return mockExperiences;
  }

  const { data, error } = await supabase
    .from("experiences")
    .select("*")
    .eq("published", true)
    .order("created_at", { ascending: false });

  if (error || !data) {
    return mockExperiences;
  }

  return data.map(mapExperience);
}

export async function getExperienceById(id: string) {
  const experiences = await getAllExperiences();
  return experiences.find((experience) => experience.id === id) ?? null;
}

export async function createExperience(payload: ExperienceInsert) {
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    return {
      data: null,
      error: new Error("Supabase is not configured. Experience creation is unavailable."),
    };
  }

  const table = supabase.from("experiences") as any;
  const { data, error } = await table.insert(payload).select().single();

  return {
    data: data ? mapExperience(data) : null,
    error: error ?? null,
  };
}

export async function updateExperience(id: string, payload: ExperienceUpdate) {
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    return {
      data: null,
      error: new Error("Supabase is not configured. Experience updates are unavailable."),
    };
  }

  const table = supabase.from("experiences") as any;
  const { data, error } = await table.update(payload).eq("id", id).select().single();

  return {
    data: data ? mapExperience(data) : null,
    error: error ?? null,
  };
}

export async function deleteExperience(id: string) {
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    return {
      success: false,
      error: new Error("Supabase is not configured. Experience deletion is unavailable."),
    };
  }

  const table = supabase.from("experiences") as any;
  const { error } = await table.delete().eq("id", id);
  return { success: !error, error: error ?? null };
}
