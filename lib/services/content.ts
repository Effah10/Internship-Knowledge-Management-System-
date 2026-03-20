import {
  announcements as mockAnnouncements,
  companies as mockCompanies,
  experiences as mockExperiences,
  knowledgeArticles as mockKnowledgeArticles,
  templates as mockTemplates,
  type Announcement,
  type Company,
  type Experience,
  type KnowledgeArticle,
  type ResourceTemplate,
} from "@/data/mock-data";
import { createServerSupabaseClient } from "@/lib/supabase";

function sortAnnouncements(items: Announcement[]) {
  return [...items].sort((left, right) => {
    if (left.pinned && !right.pinned) {
      return -1;
    }

    if (!left.pinned && right.pinned) {
      return 1;
    }

    return right.publishedAt.localeCompare(left.publishedAt);
  });
}

export async function getKnowledgeArticles() {
  const supabase = createServerSupabaseClient();

  if (!supabase) {
    return mockKnowledgeArticles;
  }

  const { data, error } = await supabase
    .from("knowledge_articles")
    .select("*")
    .eq("published", true)
    .order("updated_at", { ascending: false });

  if (error || !data) {
    return mockKnowledgeArticles;
  }

  return data.map<KnowledgeArticle>((article) => ({
    id: article.id,
    slug: article.slug,
    title: article.title,
    categoryId: article.category_id,
    category: article.category_name,
    summary: article.summary,
    content: article.content,
    updatedAt: article.updated_at,
    readTime: article.read_time,
  }));
}

export async function getKnowledgeArticleBySlug(slug: string) {
  const articles = await getKnowledgeArticles();
  return articles.find((article) => article.slug === slug) ?? null;
}

export async function getCompanies() {
  const supabase = createServerSupabaseClient();

  if (!supabase) {
    return mockCompanies;
  }

  const { data, error } = await supabase
    .from("companies")
    .select("*")
    .eq("published", true)
    .order("name");

  if (error || !data) {
    return mockCompanies;
  }

  return data.map<Company>((company) => ({
    id: company.id,
    name: company.name,
    industry: company.industry,
    location: company.location,
    previousInternshipAcceptance: company.previous_internship_acceptance,
    notes: company.notes,
  }));
}

export async function getTemplates() {
  const supabase = createServerSupabaseClient();

  if (!supabase) {
    return mockTemplates;
  }

  const { data, error } = await supabase
    .from("templates")
    .select("*")
    .eq("published", true)
    .order("title");

  if (error || !data) {
    return mockTemplates;
  }

  return data.map<ResourceTemplate>((template) => ({
    id: template.id,
    title: template.title,
    category: template.category,
    description: template.description,
    type: template.type,
    href: template.href,
    actionLabel: template.action_label,
  }));
}

export async function getAnnouncements() {
  const supabase = createServerSupabaseClient();

  if (!supabase) {
    return sortAnnouncements(mockAnnouncements);
  }

  const { data, error } = await supabase
    .from("announcements")
    .select("*")
    .eq("published", true)
    .order("published_at", { ascending: false });

  if (error || !data) {
    return sortAnnouncements(mockAnnouncements);
  }

  return sortAnnouncements(
    data.map<Announcement>((announcement) => ({
      id: announcement.id,
      title: announcement.title,
      summary: announcement.summary,
      publishedAt: announcement.published_at,
      pinned: announcement.pinned,
      important: announcement.important,
    })),
  );
}

export async function getExperiences() {
  const supabase = createServerSupabaseClient();

  if (!supabase) {
    return mockExperiences;
  }

  const { data, error } = await supabase
    .from("student_experiences")
    .select("*")
    .eq("published", true)
    .order("created_at", { ascending: false });

  if (error || !data) {
    return mockExperiences;
  }

  return data.map<Experience>((experience) => ({
    id: experience.id,
    studentName: experience.student_name,
    company: experience.company,
    role: experience.role,
    lessonsLearnt: experience.lessons_learnt,
    challengesFaced: experience.challenges_faced,
    advice: experience.advice,
  }));
}
