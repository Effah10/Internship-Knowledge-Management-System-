import "server-only";

import { createServerSupabaseClient } from "@/lib/supabase/server";

export type AdminInsightCounts = {
  knowledgeArticles: number;
  templates: number;
  experiences: number;
  announcements: number;
  companies: number;
  resourceSubmissionsPending: number;
};

/**
 * Loads aggregate counts from Supabase for the admin dashboard insights card.
 * Each count uses `select` with `{ count: "exact", head: true }` (no row payload).
 */
export async function fetchAdminInsightCounts(): Promise<{
  data: AdminInsightCounts | null;
  error: string | null;
}> {
  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return { data: null, error: "Supabase is not configured." };
    }

    const [
      articlesRes,
      templatesRes,
      experiencesRes,
      announcementsRes,
      companiesRes,
      pendingRes,
    ] = await Promise.all([
      supabase.from("knowledge_articles").select("id", { count: "exact", head: true }),
      supabase.from("templates").select("id", { count: "exact", head: true }),
      supabase.from("experiences").select("id", { count: "exact", head: true }),
      supabase.from("announcements").select("id", { count: "exact", head: true }),
      supabase.from("companies").select("id", { count: "exact", head: true }),
      supabase
        .from("resource_submissions")
        .select("id", { count: "exact", head: true })
        .eq("status", "pending"),
    ]);

    const checks = [
      articlesRes.error,
      templatesRes.error,
      experiencesRes.error,
      announcementsRes.error,
      companiesRes.error,
      pendingRes.error,
    ].filter(Boolean);
    if (checks.length > 0) {
      const first = checks[0];
      const msg =
        first && typeof first === "object" && "message" in first
          ? String((first as { message?: string }).message)
          : "Count query failed.";
      return { data: null, error: msg };
    }

    const data: AdminInsightCounts = {
      knowledgeArticles: articlesRes.count ?? 0,
      templates: templatesRes.count ?? 0,
      experiences: experiencesRes.count ?? 0,
      announcements: announcementsRes.count ?? 0,
      companies: companiesRes.count ?? 0,
      resourceSubmissionsPending: pendingRes.count ?? 0,
    };

    return { data, error: null };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to load insight counts.";
    return { data: null, error: message };
  }
}

function plural(n: number, singular: string, pluralForm: string) {
  return n === 1 ? singular : pluralForm;
}

/** Natural-language overview for I-KNOW insights (template-driven copy). */
export function generateAdminInsightSummary(counts: AdminInsightCounts): string {
  const {
    knowledgeArticles,
    templates,
    experiences,
    announcements,
    companies,
    resourceSubmissionsPending,
  } = counts;

  const articleWord = plural(knowledgeArticles, "knowledge article", "knowledge articles");
  const templateWord = plural(templates, "template", "templates");
  const expWord = plural(experiences, "student experience", "student experiences");
  const annWord = plural(announcements, "announcement", "announcements");
  const companyWord = plural(companies, "company record", "company records");

  let text = `The system currently contains ${knowledgeArticles} ${articleWord}, ${templates} ${templateWord}, and ${experiences} ${expWord}. `;
  text += `There ${announcements === 1 ? "is" : "are"} ${announcements} ${annWord} and ${companies} ${companyWord}. `;

  if (resourceSubmissionsPending > 0) {
    text += `There ${resourceSubmissionsPending === 1 ? "is" : "are"} ${resourceSubmissionsPending} pending resource ${plural(resourceSubmissionsPending, "submission", "submissions")} awaiting review. `;
  } else {
    text += `There are no pending resource submissions awaiting review. `;
  }

  const moduleTotal =
    knowledgeArticles + templates + experiences + announcements + companies;
  if (moduleTotal === 0 && resourceSubmissionsPending === 0) {
    text += "Content is minimal; consider seeding articles and templates as usage grows.";
  } else if (resourceSubmissionsPending > 3) {
    text += "Review activity is elevated—prioritize the submission queue when possible.";
  } else {
    text += "Activity appears consistent across modules.";
  }

  return text;
}
