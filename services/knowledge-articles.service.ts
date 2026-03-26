import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/types";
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
  updated_at?: string | null;
  created_at?: string | null;
  author_id?: string | null;
};

type KnowledgeArticleInsert =
  Database["public"]["Tables"]["knowledge_articles"]["Insert"];
type KnowledgeArticleUpdate =
  Database["public"]["Tables"]["knowledge_articles"]["Update"];

export type KnowledgeArticleQueryOptions = {
  throwOnError?: boolean;
};

type QueryOptions = KnowledgeArticleQueryOptions;

type MutationResult = {
  data: KnowledgeArticle | null;
  error: Error | null;
};

type DeleteResult = {
  success: boolean;
  error: Error | null;
};

/** Full write payload aligned with `knowledge_articles` Insert/Update. */
export type KnowledgeArticleWriteInput = {
  title: string;
  /** May be empty; service generates from title when missing. */
  slug: string;
  summary: string;
  content: string;
  categoryId?: string;
};

/** Server-side guard before hitting Supabase. */
function validationMessageForWriteInput(
  input: KnowledgeArticleWriteInput,
): string | null {
  if (!input.title.trim()) {
    return "Title is required.";
  }
  if (!input.summary.trim()) {
    return "Summary is required.";
  }
  if (!input.content.trim()) {
    return "Content is required.";
  }
  return null;
}

/** @deprecated Use `KnowledgeArticleWriteInput` */
export type KnowledgeArticleCreateInput = KnowledgeArticleWriteInput;

export type KnowledgeArticleUpdateInput = KnowledgeArticleWriteInput;

export type KnowledgeArticlesListResult = {
  articles: KnowledgeArticle[];
  error: string | null;
};

const IS_DEV = process.env.NODE_ENV === "development";

type PostgrestErrorLike = {
  message?: string;
  code?: string;
  details?: string;
  hint?: string;
};

function logMutationDevDetail(context: string, error: unknown) {
  if (!IS_DEV) return;
  const e = error as PostgrestErrorLike;
  if (e && typeof e === "object" && "message" in e) {
    console.error(`[knowledge-articles.service] ${context}`, {
      message: e.message,
      code: e.code,
      details: e.details,
      hint: e.hint,
    });
  } else {
    console.error(`[knowledge-articles.service] ${context}`, error);
  }
}

/** Maps Postgres / PostgREST errors to user-facing messages (slug unique, FK, RLS / zero rows). */
export function normalizeKnowledgeArticleError(error: unknown): Error {
  const e = error as PostgrestErrorLike;
  const code = e?.code ?? "";
  const msg = (e?.message ?? "").toLowerCase();
  const details = (e?.details ?? "").toLowerCase();

  if (
    code === "23505" ||
    msg.includes("duplicate key") ||
    msg.includes("unique constraint")
  ) {
    if (msg.includes("slug") || details.includes("slug")) {
      return new Error(
        "That slug is already used by another article. Choose a different slug.",
      );
    }
    return new Error(
      "This value conflicts with an existing record (duplicate).",
    );
  }

  if (code === "23503") {
    return new Error(
      "Invalid category or linked record. Choose a category from the list.",
    );
  }

  if (code === "23502" && (msg.includes("category_id") || details.includes("category_id"))) {
    return new Error("Category is required by your current database schema.");
  }

  if (
    code === "42501" ||
    msg.includes("row-level security") ||
    msg.includes("violates row-level security") ||
    msg.includes("permission denied")
  ) {
    return new Error(
      "Permission denied by row-level security. Ensure your Supabase policies allow admins to insert and update knowledge_articles.",
    );
  }

  if (
    code === "PGRST116" ||
    msg.includes("json object requested") ||
    msg.includes("(no) rows returned")
  ) {
    return new Error(
      "Nothing was updated or saved. You may not have permission, or the article no longer exists.",
    );
  }

  if (error instanceof Error && error.message) {
    return error;
  }

  return new Error(e?.message || "Something went wrong saving the article.");
}

function toError(error: unknown, fallbackMessage: string) {
  if (error instanceof Error) {
    return error;
  }
  if (
    error &&
    typeof error === "object" &&
    "message" in error &&
    typeof (error as { message: unknown }).message === "string" &&
    (error as { message: string }).message.length > 0
  ) {
    return new Error((error as { message: string }).message);
  }
  return new Error(fallbackMessage);
}

export function createSlug(value: string, id: string) {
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

async function getCategoryNamesById(categoryIds: string[]) {
  const uniqueIds = [...new Set(categoryIds.filter(Boolean))];
  if (uniqueIds.length === 0) {
    return new Map<string, string>();
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return new Map<string, string>();
  }

  const { data, error } = await supabase
    .from("categories")
    .select("id, name")
    .in("id", uniqueIds);

  if (error) {
    if (IS_DEV) {
      console.error("[knowledge-articles.service] category name lookup failed", error);
    }
    return new Map<string, string>();
  }

  const map = new Map<string, string>();
  for (const row of data ?? []) {
    const item = row as { id: string; name: string | null };
    if (item.id && item.name) {
      map.set(item.id, item.name);
    }
  }

  return map;
}

function mapKnowledgeArticle(
  row: KnowledgeArticleRow,
  categoryNamesById?: Map<string, string>,
): KnowledgeArticle {
  const title = row.title ?? row.name ?? "Untitled Article";
  const summary = row.summary ?? row.description ?? row.content ?? "";
  const content = row.content ?? row.description ?? row.summary ?? "";
  const categoryId = row.category_id ?? "";
  const categoryName =
    (categoryId ? categoryNamesById?.get(categoryId) : null) ?? "Uncategorized";
  const date = row.updated_at ?? row.created_at ?? new Date().toISOString();

  return {
    id: row.id,
    slug: row.slug ?? createSlug(title, row.id),
    title,
    categoryId,
    category: categoryName,
    summary,
    content,
    updatedAt: String(date).slice(0, 10),
    readTime: estimateReadTime(content),
    createdAt: row.created_at ? String(row.created_at) : undefined,
  };
}

function mapInsertPayload(
  input: KnowledgeArticleWriteInput,
  options?: { authorId?: string | null },
): KnowledgeArticleInsert {
  const title = input.title.trim();
  const slugRaw = input.slug.trim();
  const slug = slugRaw
    ? createSlug(slugRaw, crypto.randomUUID())
    : createSlug(title, crypto.randomUUID());
  const content = input.content.trim();

  const row: KnowledgeArticleInsert = {
    slug,
    title,
    summary: input.summary.trim(),
    content,
    updated_at: new Date().toISOString(),
  };

  const categoryId = input.categoryId?.trim();
  if (categoryId) {
    row.category_id = categoryId;
  } else {
    row.category_id = null;
  }

  if (options?.authorId) {
    row.author_id = options.authorId;
  }

  return row;
}

function mapUpdatePayload(
  input: KnowledgeArticleWriteInput,
  articleId: string,
): KnowledgeArticleUpdate {
  const title = input.title.trim();
  const slugRaw = input.slug.trim();
  const slug =
    slugRaw ? createSlug(slugRaw, articleId) : createSlug(title, articleId);
  const content = input.content.trim();

  const row: KnowledgeArticleUpdate = {
    slug,
    title,
    summary: input.summary.trim(),
    content,
    updated_at: new Date().toISOString(),
  };

  const categoryId = input.categoryId?.trim();
  row.category_id = categoryId ? categoryId : null;

  return row;
}

function sortKnowledgeArticles(items: KnowledgeArticle[]) {
  return [...items].sort((left, right) => {
    const leftKey = left.createdAt ?? left.updatedAt;
    const rightKey = right.createdAt ?? right.updatedAt;
    return rightKey.localeCompare(leftKey);
  });
}

function handleQueryError(error: unknown, options?: QueryOptions): never | [] {
  const normalizedError = toError(error, "Knowledge articles query failed.");
  console.error(
    "[knowledge-articles.service] Failed to fetch knowledge articles:",
    normalizedError,
  );

  if (options?.throwOnError === true) {
    throw normalizedError;
  }

  return [];
}

export async function listKnowledgeArticlesForAdmin(): Promise<KnowledgeArticlesListResult> {
  try {
    const articles = await getAllKnowledgeArticles({ throwOnError: true });
    return { articles, error: null };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to load knowledge articles.";
    console.error(
      "[knowledge-articles.service] listKnowledgeArticlesForAdmin:",
      error,
    );
    return { articles: [], error: message };
  }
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

    const categoryNamesById = await getCategoryNamesById(
      rows.map((row) => row.category_id ?? ""),
    );
    let articles = sortKnowledgeArticles(
      rows.map((row) => mapKnowledgeArticle(row, categoryNamesById)),
    );

    return articles;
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

    if (!row) return null;
    const categoryNamesById = await getCategoryNamesById([row.category_id ?? ""]);
    return mapKnowledgeArticle(row, categoryNamesById);
  } catch (error) {
    const normalizedError = toError(
      error,
      "Knowledge article lookup by id failed.",
    );
    console.error(
      "[knowledge-articles.service] Failed to fetch knowledge article by id:",
      normalizedError,
    );

    if (options?.throwOnError === true) {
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
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error("Supabase is not configured for knowledge articles.");
    }

    const { data, error } = await supabase
      .from("knowledge_articles")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    const row = data as KnowledgeArticleRow | null;

    if (error) {
      throw error;
    }

    const categoryNamesById = await getCategoryNamesById([row?.category_id ?? ""]);
    const article = row ? mapKnowledgeArticle(row, categoryNamesById) : null;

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

    if (options?.throwOnError === true) {
      throw normalizedError;
    }

    return null;
  }
}

export async function createKnowledgeArticle(
  payload: KnowledgeArticleWriteInput,
  options?: { authorId?: string | null },
): Promise<MutationResult> {
  const invalid = validationMessageForWriteInput(payload);
  if (invalid) {
    return { data: null, error: new Error(invalid) };
  }

  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error(
        "Supabase is not configured. Knowledge article creation is unavailable.",
      );
    }

    const insertPayload = mapInsertPayload(payload, options);

    if (IS_DEV) {
      console.log("[admin-articles-create-debug] Supabase insert payload", {
        payload: insertPayload,
      });
    }

    const { data, error } = await supabase
      .from("knowledge_articles")
      .insert(insertPayload)
      .select("*")
      .single();

    if (IS_DEV) {
      const errObj = error as
        | (Error & { code?: string; details?: string; hint?: string })
        | null;
      console.log("[admin-articles-create-debug] raw Supabase insert response", {
        data,
        error: errObj
          ? {
              message: errObj.message,
              code: errObj.code,
              details: errObj.details,
              hint: errObj.hint,
            }
          : null,
      });
    }

    if (error) {
      throw error;
    }

    return {
      data: data ? mapKnowledgeArticle(data as KnowledgeArticleRow) : null,
      error: null,
    };
  } catch (error) {
    logMutationDevDetail("createKnowledgeArticle", error);
    const normalizedError = normalizeKnowledgeArticleError(error);

    if (!IS_DEV) {
      console.error(
        "[knowledge-articles.service] Failed to create knowledge article:",
        normalizedError.message,
      );
    }

    return {
      data: null,
      error: normalizedError,
    };
  }
}

export async function updateKnowledgeArticle(
  id: string,
  payload: KnowledgeArticleWriteInput,
): Promise<MutationResult> {
  const invalid = validationMessageForWriteInput(payload);
  if (invalid) {
    return { data: null, error: new Error(invalid) };
  }

  const articleId = id.trim();
  if (!articleId) {
    return { data: null, error: new Error("Article id is required for update.") };
  }

  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error(
        "Supabase is not configured. Knowledge article updates are unavailable.",
      );
    }

    const updatePayload = mapUpdatePayload(payload, articleId);

    if (IS_DEV) {
      console.log("[admin-articles-update-debug] Supabase update payload", {
        articleId,
        payload: updatePayload,
      });
    }

    const { data, error } = await supabase
      .from("knowledge_articles")
      .update(updatePayload)
      .eq("id", articleId)
      .select("*")
      .single();

    if (IS_DEV) {
      const errObj = error as
        | (Error & { code?: string; details?: string; hint?: string })
        | null;
      console.log("[admin-articles-update-debug] raw Supabase update response", {
        articleId,
        data,
        error: errObj
          ? {
              message: errObj.message,
              code: errObj.code,
              details: errObj.details,
              hint: errObj.hint,
            }
          : null,
      });
    }

    if (error) {
      throw error;
    }

    return {
      data: data ? mapKnowledgeArticle(data as KnowledgeArticleRow) : null,
      error: null,
    };
  } catch (error) {
    logMutationDevDetail("updateKnowledgeArticle", error);
    const normalizedError = normalizeKnowledgeArticleError(error);

    if (!IS_DEV) {
      console.error(
        "[knowledge-articles.service] Failed to update knowledge article:",
        normalizedError.message,
      );
    }

    return {
      data: null,
      error: normalizedError,
    };
  }
}

export async function deleteKnowledgeArticle(id: string): Promise<DeleteResult> {
  const articleId = id.trim();

  try {
    const supabase = await createServerSupabaseClient();

    if (!supabase) {
      throw new Error(
        "Supabase is not configured. Knowledge article deletion is unavailable.",
      );
    }

    // Temporary debug (development only): trace id + raw PostgREST delete payload.
    if (IS_DEV) {
      console.log("[admin-articles-delete-debug] calling Supabase delete", {
        table: "knowledge_articles",
        articleIdSentToEq: articleId,
      });
    }

    const { data, error } = await supabase
      .from("knowledge_articles")
      .delete()
      .eq("id", articleId)
      .select("id");

    if (IS_DEV) {
      const errObj = error as
        | (Error & { code?: string; details?: string; hint?: string })
        | null;
      console.log("[admin-articles-delete-debug] raw Supabase delete() response", {
        articleIdSentToEq: articleId,
        // Raw shape from @supabase/supabase-js: { data, error }
        data,
        error: errObj
          ? {
              message: errObj.message,
              code: errObj.code,
              details: errObj.details,
              hint: errObj.hint,
            }
          : null,
      });
    }

    if (error) {
      if (IS_DEV) {
        console.error(
          "[admin-articles-delete-debug] Supabase delete returned error object (see above)",
          error,
        );
      }
      throw error;
    }

    if (!data?.length) {
      throw Object.assign(
        new Error(
          "No row was deleted. Confirm the article id and your DELETE policy on knowledge_articles (RLS).",
        ),
        { code: "PGRST116" },
      );
    }

    const { data: verifyRow, error: verifyError } = await supabase
      .from("knowledge_articles")
      .select("id")
      .eq("id", articleId)
      .maybeSingle();

    if (IS_DEV) {
      console.log("[admin-articles-delete-debug] post-delete row verify", {
        articleIdSentToEq: articleId,
        verifyError: verifyError ?? null,
        stillPresent: verifyRow != null,
      });
    }

    if (verifyError) {
      throw verifyError;
    }

    if (verifyRow != null) {
      const msg =
        "Delete did not remove the row from the database. Check RLS policies on public.knowledge_articles for DELETE.";
      if (IS_DEV) {
        console.error("[admin-articles-delete-debug] verify: row still exists", {
          articleIdSentToEq: articleId,
        });
      }
      return {
        success: false,
        error: new Error(msg),
      };
    }

    if (IS_DEV) {
      console.log("[admin-articles-delete-debug] delete succeeded", {
        articleIdSentToEq: articleId,
      });
    }

    return {
      success: true,
      error: null,
    };
  } catch (error) {
    logMutationDevDetail("deleteKnowledgeArticle", error);
    const normalizedError = normalizeKnowledgeArticleError(error);

    if (!IS_DEV) {
      console.error(
        "[knowledge-articles.service] Failed to delete knowledge article:",
        normalizedError.message,
      );
    }

    return {
      success: false,
      error: normalizedError,
    };
  }
}
