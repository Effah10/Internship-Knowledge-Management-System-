"use server";

import { revalidatePath } from "next/cache";
import {
  insertResourceSubmission,
  removeStudentSuggestionFile,
  uploadStudentSuggestionFile,
} from "@/services/resource-submissions.service";
import { getCurrentProfile, getCurrentUser } from "@/services/auth-server";

export async function submitStudentResourceSuggestionAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false as const, message: "Please sign in to suggest a resource." };
  }

  const profile = await getCurrentProfile({ userId: user.id });
  if (!profile) {
    return {
      ok: false as const,
      message:
        "We could not load your profile. Please contact the Training Unit.",
    };
  }

  if (profile.role !== "student") {
    return {
      ok: false as const,
      message: "Only student accounts can submit resource suggestions here.",
    };
  }

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const maybeFile = formData.get("file");

  if (!title) {
    return { ok: false as const, message: "Title is required." };
  }
  if (!description) {
    return { ok: false as const, message: "Description is required." };
  }

  const hasFileLikeShape =
    Boolean(maybeFile) &&
    typeof maybeFile === "object" &&
    maybeFile !== null &&
    "name" in maybeFile &&
    "arrayBuffer" in maybeFile;

  if (!hasFileLikeShape) {
    return { ok: false as const, message: "Please choose a file to upload." };
  }

  const file = maybeFile as File;

  const upload = await uploadStudentSuggestionFile(user.id, file);
  if (upload.error || !upload.data) {
    return {
      ok: false as const,
      message: upload.error?.message ?? "File upload failed.",
    };
  }

  const { publicUrl, fileType, storagePath } = upload.data;

  const inserted = await insertResourceSubmission({
    title,
    description,
    file_url: publicUrl,
    file_type: fileType,
    submitted_by: user.id,
    status: "pending",
  });

  if (inserted.error || !inserted.data) {
    await removeStudentSuggestionFile(storagePath);
    return {
      ok: false as const,
      message: inserted.error?.message ?? "Could not save your submission.",
    };
  }

  revalidatePath("/templates");
  revalidatePath("/student/upload-resource");

  return {
    ok: true as const,
    message: "Your resource suggestion was submitted for review.",
  };
}
