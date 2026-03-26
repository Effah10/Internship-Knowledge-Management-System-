import type { Experience } from "@/lib/types/entities";
import { ExperiencesClientPage } from "@/app/experiences/experiences-client";
import { getAllExperiences } from "@/services/experiences.service";

export const dynamic = "force-dynamic";

export default async function ExperiencesPage() {
  let experiences: Experience[] = [];
  let loadError = false;

  try {
    experiences = await getAllExperiences({ throwOnError: true });
  } catch (error) {
    loadError = true;
    console.error("[experiences.page] Failed to load experiences:", error);
  }

  return <ExperiencesClientPage experiences={experiences} loadError={loadError} />;
}
