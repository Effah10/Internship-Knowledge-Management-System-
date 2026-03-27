"use server";

import { revalidatePath } from "next/cache";
import type { ExperienceWriteInput } from "@/services/experiences.service";
import { createExperience } from "@/services/experiences";
import { getCurrentProfile, getCurrentUser } from "@/services/auth-server";

export async function submitStudentExperienceAction(
  input: Omit<ExperienceWriteInput, "status">,
) {
  const user = await getCurrentUser();
  if (!user) {
    return {
      ok: false as const,
      message: "Please sign in to submit your internship experience.",
    };
  }

  const profile = await getCurrentProfile({ userId: user.id });
  if (!profile) {
    return {
      ok: false as const,
      message:
        "We could not load your student profile. Please contact the Training Unit.",
    };
  }

  if (profile.role !== "student") {
    return {
      ok: false as const,
      message: "Only student accounts can submit internship experiences here.",
    };
  }

  const payload: ExperienceWriteInput = {
    studentName: input.studentName,
    companyName: input.companyName,
    role: input.role,
    lessonsLearnt: input.lessonsLearnt,
    challenges: input.challenges,
    advice: input.advice,
    status: "draft",
  };

  const { data, error } = await createExperience(payload);
  if (error || !data) {
    return {
      ok: false as const,
      message: error?.message ?? "Could not submit your experience.",
    };
  }

  revalidatePath("/experiences");
  revalidatePath("/student/submit-experience");

  return {
    ok: true as const,
    message: "Your internship experience has been submitted successfully.",
  };
}
