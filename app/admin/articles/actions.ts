"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/services/auth-server";
import type { KnowledgeArticle } from "@/lib/types/entities";
import {
  createKnowledgeArticle,
  deleteKnowledgeArticle,
  listKnowledgeArticlesForAdmin,
  updateKnowledgeArticle,
} from "@/services/knowledge-articles.service";
import type { KnowledgeArticleWriteInput } from "@/services/knowledge-articles.service";

function revalidateArticleSurfaces() {
  revalidatePath("/admin/articles");
  revalidatePath("/admin");
  revalidatePath("/knowledge-base", "layout");
}

async function articlesAfterMutation(): Promise<{
  articles: KnowledgeArticle[] | null;
  warning?: string;
}> {
  const { articles, error } = await listKnowledgeArticlesForAdmin();

  if (error) {
    return {
      articles: null,
      warning: `Saved in Supabase, but the article list could not be reloaded from the database: ${error}`,
    };
  }

  return { articles };
}

export async function createArticleAction(input: KnowledgeArticleWriteInput) {
  const dev = process.env.NODE_ENV === "development";
  const user = await getCurrentUser();
  const authorId = user?.id ?? null;

  if (dev) {
    console.log("[admin-articles-create-debug] payload to service", {
      input,
      authorId,
    });
  }

  const { data, error } = await createKnowledgeArticle(input, { authorId });

  if (dev) {
    console.log("[admin-articles-create-debug] service result", {
      ok: !error,
      data,
      errorMessage: error?.message ?? null,
    });
  }

  if (error) {
    return {
      ok: false as const,
      message: error.message,
      articles: [] as KnowledgeArticle[],
    };
  }

  revalidateArticleSurfaces();

  const { articles, warning } = await articlesAfterMutation();

  if (dev) {
    console.log("[admin-articles-create-debug] list source after create", {
      source: articles ? "supabase-refetch" : "none-refetch-failed",
      listCount: articles?.length ?? null,
      warning: warning ?? null,
    });
  }

  return {
    ok: true as const,
    articles,
    ...(warning ? { warning } : {}),
  };
}

export async function updateArticleAction(
  id: string,
  input: KnowledgeArticleWriteInput,
) {
  const dev = process.env.NODE_ENV === "development";
  const trimmedId = id.trim();

  if (dev) {
    console.log("[admin-articles-update-debug] payload to service", {
      articleId: trimmedId,
      input,
    });
  }

  const { data, error } = await updateKnowledgeArticle(trimmedId, input);

  if (dev) {
    console.log("[admin-articles-update-debug] service result", {
      articleId: trimmedId,
      ok: !error,
      data,
      errorMessage: error?.message ?? null,
    });
  }

  if (error) {
    return {
      ok: false as const,
      message: error.message,
      articles: [] as KnowledgeArticle[],
    };
  }

  revalidateArticleSurfaces();

  const { articles, warning } = await articlesAfterMutation();

  if (dev) {
    console.log("[admin-articles-update-debug] list source after update", {
      articleId: trimmedId,
      source: articles ? "supabase-refetch" : "none-refetch-failed",
      listCount: articles?.length ?? null,
      warning: warning ?? null,
    });
  }

  return {
    ok: true as const,
    articles,
    ...(warning ? { warning } : {}),
  };
}

export async function deleteArticleAction(id: string) {
  const trimmedId = id.trim();
  const dev = process.env.NODE_ENV === "development";

  if (dev) {
    console.log("[admin-articles-delete-debug] deleteArticleAction: id for service", {
      articleId: trimmedId,
    });
  }

  const { success, error } = await deleteKnowledgeArticle(trimmedId);

  if (dev) {
    console.log("[admin-articles-delete-debug] deleteArticleAction: service returned", {
      articleId: trimmedId,
      success,
      errorMessage: error?.message ?? null,
    });
  }

  if (!success || error) {
    if (dev) {
      console.error("[admin-articles-delete-debug] deleteArticleAction: FAILED (UI must not remove row)", {
        articleId: trimmedId,
        errorMessage: error?.message ?? "unknown",
      });
    }
    return {
      ok: false as const,
      message: error?.message ?? "Could not delete article.",
      articles: [] as KnowledgeArticle[],
    };
  }

  revalidateArticleSurfaces();

  const { articles, warning } = await articlesAfterMutation();

  if (dev) {
    console.log("[admin-articles-delete-debug] deleteArticleAction: list re-fetched after delete", {
      articleId: trimmedId,
      source: articles ? "supabase-refetch" : "none-refetch-failed",
      listCount: articles?.length ?? null,
      listWarning: warning ?? null,
    });
  }

  return {
    ok: true as const,
    articles,
    ...(warning ? { warning } : {}),
  };
}
