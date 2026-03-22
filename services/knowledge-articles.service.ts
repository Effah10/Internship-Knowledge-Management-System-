import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { KnowledgeArticle } from "@/lib/types/entities";

type KnowledgeArticleRow = {
  id: string;
  name?: string | null;
  title?: string | null;
  description?: string | null;
  summary?: string | null;
  content?: string | null;
  slug?: string | null;
  category_id?: string | null;
  category_name?: string | null;
  updated_at?: string | null;
  created_at?: string | null;
};

type QueryOptions = {
  throwOnError?: boolean;
};

type MutationResult = {
  data: KnowledgeArticle | null;
  error: Error | null;
};

type DeleteResult = {
  success: boolean;
  error: Error | null;
};

export type KnowledgeArticleCreateInput = {
  name?: string;
  title?: string;
  description?: string;
  summary?: string;
  content?: string;
  createdAt?: string;
};

export type KnowledgeArticleUpdateInput = Partial<KnowledgeArticleCreateInput>;

const FALLBACK_CATEGORY_ID = "general";
const FALLBACK_CATEGORY_NAME = "General Guidance";

function toError(error: unknown, fallbackMessage: string) {
  return error instanceof Error ? error : new Error(fallbackMessage);
}

function createSlug(value: string, id: string) {
  const slug = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug || id;
}

function estimateReadTime(content: string) {
  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(wordCount / 200));
  return `${minutes} min read`;
}

function mapKnowledgeArticle(row: KnowledgeArticleRow): KnowledgeArticle {
  const title = row.title ?? row.name ?? "Untitled Article";
  const summary = row.summary ?? row.description ?? row.content ?? "";
  const content = row.content ?? row.description ?? row.summary ?? "";
  const categoryId = row.category_id ?? FALLBACK_CATEGORY_ID;
  const categoryName = row.category_name ?? FALLBACK_CATEGORY_NAME;
  const date = row.updated_at ?? row.created_at ?? new Date().toISOString();

  return {
    id: row.id,
    slug: row.slug ?? createSlug(title, row.id),
    title,
    categoryId,
    category: categoryName,
    summary,
    content,
    updatedAt: date.slice(0, 10),
    readTime: estimateReadTime(content),
  };
}

function mapCreatePayload(input: KnowledgeArticleCreateInput) {
  return {
    title: input.title ?? input.name ?? "",
    summary: input.summary ?? input.description ?? input.content ?? "",
    content: input.content ?? input.description ?? input.summary ?? "",
    created_at: input.createdAt
      ? new Date(input.createdAt).toISOString()
      : undefined,
  };
}

function mapUpdatePayload(input: KnowledgeArticleUpdateInput) {
  return {
    title: input.title ?? input.name,
    summary: input.summary ?? input.description ?? input.content,
    content: input.content ?? input.description ?? input.summary,
    created_at: input.createdAt
      ? new Date(input.createdAt).toISOString()
      : undefined,
  };
}

function sortKnowledgeArticles(items: KnowledgeArticle[]) {
  return [...items].sort((left, right) =>
    right.updatedAt.localeCompare(left.updatedAt),
  );
}

function handleQueryError(error: unknown, options?: QueryOptions): never | [] {
  const normalizedError = toError(error, "Knowledge articles query failed.");
  console.error(
    "[knowledge-articles.service] Failed to fetch knowledge articles:",
    normalizedError,
  );

  if (options?.throwOnError) {
    throw normalizedError;
  }

  return [];
}

export async function getAllKnowledgeArticles(options?: QueryOptions) {
  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error("Supabase is not configured for knowledge articles.");
    }

    const { data, error } = await supabase
      .from("knowledge_articles")
      .select("*")
      .order("created_at", { ascending: false });
    const rows = (data ?? []) as KnowledgeArticleRow[];

    if (error) {
      throw error;
    }

    return sortKnowledgeArticles(rows.map(mapKnowledgeArticle));
  } catch (error) {
    return handleQueryError(error, options);
  }
}

export async function getKnowledgeArticleById(
  id: string,
  options?: QueryOptions,
) {
  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error("Supabase is not configured for knowledge articles.");
    }

    const { data, error } = await supabase
      .from("knowledge_articles")
      .select("*")
      .eq("id", id)
      .single();
    const row = data as KnowledgeArticleRow | null;

    if (error) {
      throw error;
    }

    return row ? mapKnowledgeArticle(row) : null;
  } catch (error) {
    const normalizedError = toError(
      error,
      "Knowledge article lookup by id failed.",
    );
    console.error(
      "[knowledge-articles.service] Failed to fetch knowledge article by id:",
      normalizedError,
    );

    if (options?.throwOnError) {
      throw normalizedError;
    }

    return null;
  }
}

export async function getKnowledgeArticleBySlug(
  slug: string,
  options?: QueryOptions,
) {
  try {
    const articles = await getAllKnowledgeArticles({ throwOnError: true });
    const article = articles.find((entry) => entry.slug === slug) ?? null;

    return article;
  } catch (error) {
    const normalizedError = toError(
      error,
      "Knowledge article lookup by slug failed.",
    );
    console.error(
      "[knowledge-articles.service] Failed to fetch knowledge article by slug:",
      normalizedError,
    );

    if (options?.throwOnError) {
      throw normalizedError;
    }

    return null;
  }
}

export async function createKnowledgeArticle(
  payload: KnowledgeArticleCreateInput,
): Promise<MutationResult> {
  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error(
        "Supabase is not configured. Knowledge article creation is unavailable.",
      );
    }

    const table = supabase.from("knowledge_articles") as any;
    const { data, error } = await table
      .insert(mapCreatePayload(payload))
      .select("*")
      .single();

    if (error) {
      throw error;
    }

    return {
      data: data ? mapKnowledgeArticle(data) : null,
      error: null,
    };
  } catch (error) {
    const normalizedError = toError(
      error,
      "Knowledge article creation failed.",
    );
    console.error(
      "[knowledge-articles.service] Failed to create knowledge article:",
      normalizedError,
    );

    return {
      data: null,
      error: normalizedError,
    };
  }
}

export async function updateKnowledgeArticle(
  id: string,
  payload: KnowledgeArticleUpdateInput,
): Promise<MutationResult> {
  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error(
        "Supabase is not configured. Knowledge article updates are unavailable.",
      );
    }

    const table = supabase.from("knowledge_articles") as any;
    const { data, error } = await table
      .update(mapUpdatePayload(payload))
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      throw error;
    }

    return {
      data: data ? mapKnowledgeArticle(data) : null,
      error: null,
    };
  } catch (error) {
    const normalizedError = toError(error, "Knowledge article update failed.");
    console.error(
      "[knowledge-articles.service] Failed to update knowledge article:",
      normalizedError,
    );

    return {
      data: null,
      error: normalizedError,
    };
  }
}

export async function deleteKnowledgeArticle(id: string): Promise<DeleteResult> {
  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error(
        "Supabase is not configured. Knowledge article deletion is unavailable.",
      );
    }

    const table = supabase.from("knowledge_articles") as any;
    const { error } = await table.delete().eq("id", id);

    if (error) {
      throw error;
    }

    return {
      success: true,
      error: null,
    };
  } catch (error) {
    const normalizedError = toError(
      error,
      "Knowledge article deletion failed.",
    );
    console.error(
      "[knowledge-articles.service] Failed to delete knowledge article:",
      normalizedError,
    );

    return {
      success: false,
      error: normalizedError,
    };
  }
}
