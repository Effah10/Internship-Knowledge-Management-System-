"use client";

import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useTransition,
} from "react";
import { AdminModal } from "@/components/admin/admin-modal";
import type { Category, KnowledgeArticle } from "@/lib/types/entities";
import {
  createArticleAction,
  deleteArticleAction,
  updateArticleAction,
} from "./actions";

type AdminArticlesClientProps = {
  initialArticles: KnowledgeArticle[];
  categories: Category[];
  fetchError: string | null;
};

type FormState = {
  title: string;
  slug: string;
  summary: string;
  content: string;
  categoryId: string;
};

const emptyForm = (categories: Category[]): FormState => ({
  title: "",
  slug: "",
  summary: "",
  content: "",
  categoryId: "",
});

function articleToForm(
  article: KnowledgeArticle,
  categories: Category[],
): FormState {
  const inList = categories.some((c) => c.id === article.categoryId);
  const categoryId = inList ? article.categoryId : "";

  return {
    title: article.title,
    slug: article.slug,
    summary: article.summary,
    content: article.content,
    categoryId,
  };
}

function formatDate(value?: string) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value.slice(0, 10);
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function AdminArticlesClient({
  initialArticles,
  categories,
  fetchError,
}: AdminArticlesClientProps) {
  const router = useRouter();
  const [articles, setArticles] = useState(initialArticles);
  const [banner, setBanner] = useState<{
    type: "success" | "error" | "warning";
    message: string;
  } | null>(fetchError ? { type: "error", message: fetchError } : null);
  const [modal, setModal] = useState<
    | { mode: "create" | "edit"; articleId?: string }
    | { mode: "delete"; article: KnowledgeArticle }
    | null
  >(null);
  const [form, setForm] = useState<FormState>(() => emptyForm(categories));
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setArticles(initialArticles);
  }, [initialArticles]);

  const categoryNameById = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((category) => {
      map.set(category.id, category.name);
    });
    return map;
  }, [categories]);

  const displayCategory = useCallback(
    (article: KnowledgeArticle) => {
      const fromCategoryId = article.categoryId
        ? categoryNameById.get(article.categoryId)
        : undefined;

      if (fromCategoryId) {
        return fromCategoryId;
      }

      if (article.category && article.category !== article.categoryId) {
        return article.category;
      }

      return "Uncategorized";
    },
    [categoryNameById],
  );

  const openCreate = useCallback(() => {
    setForm(emptyForm(categories));
    setFormError(null);
    setModal({ mode: "create" });
  }, [categories]);

  const openEdit = useCallback(
    (article: KnowledgeArticle) => {
      setForm(articleToForm(article, categories));
      setFormError(null);
      setModal({ mode: "edit", articleId: article.id });
    },
    [categories],
  );

  const openDelete = useCallback((article: KnowledgeArticle) => {
    setModal({ mode: "delete", article });
  }, []);

  const closeModal = useCallback(() => {
    setModal(null);
    setFormError(null);
  }, []);

  const handleFormField = useCallback(
    (field: keyof FormState, value: string | boolean) => {
      setForm((prev) => ({ ...prev, [field]: value }));
    },
    [],
  );

  const buildWriteInput = useCallback(() => {
    const cid = form.categoryId.trim();
    return {
      title: form.title.trim(),
      slug: form.slug.trim(),
      summary: form.summary.trim(),
      content: form.content.trim(),
      categoryId: cid || undefined,
    };
  }, [form]);

  const validateForm = useCallback(() => {
    if (!form.title.trim()) return "Title is required.";
    if (!form.summary.trim()) return "Summary is required.";
    if (!form.content.trim()) return "Content is required.";
    const cid = form.categoryId.trim();
    if (cid && !categories.some((c) => c.id === cid)) {
      return "Choose a category that exists in the database (reload the page if the list looks wrong).";
    }
    return null;
  }, [form, categories]);

  const submitForm = useCallback(() => {
    const err = validateForm();
    if (err) {
      setFormError(err);
      return;
    }
    setFormError(null);
    const input = buildWriteInput();

    startTransition(async () => {
      if (modal?.mode === "create") {
        if (process.env.NODE_ENV === "development") {
          console.log("[admin-articles-create-debug] client: invoking action", {
            input,
          });
        }

        const result = await createArticleAction(input);

        if (process.env.NODE_ENV === "development") {
          console.log("[admin-articles-create-debug] client: action result", {
            ok: result.ok,
            source: result.ok
              ? result.articles
                ? "supabase-refetch"
                : "none-refetch-failed"
              : "error",
            ...(result.ok ? {} : { message: result.message }),
          });
        }

        if (!result.ok) {
          setFormError(result.message);
          setBanner({ type: "error", message: result.message });
          return;
        }

        if (result.articles) {
          setArticles(result.articles);
        }

        setBanner(
          result.warning ?
            { type: "warning", message: result.warning }
          : { type: "success", message: "Article created." },
        );
        closeModal();
        router.refresh();
        return;
      }

      if (modal?.mode === "edit" && modal.articleId) {
        if (process.env.NODE_ENV === "development") {
          console.log("[admin-articles-update-debug] client: invoking action", {
            articleId: modal.articleId,
            input,
          });
        }

        const result = await updateArticleAction(modal.articleId, input);

        if (process.env.NODE_ENV === "development") {
          console.log("[admin-articles-update-debug] client: action result", {
            articleId: modal.articleId,
            ok: result.ok,
            source: result.ok
              ? result.articles
                ? "supabase-refetch"
                : "none-refetch-failed"
              : "error",
            ...(result.ok ? {} : { message: result.message }),
          });
        }

        if (!result.ok) {
          setFormError(result.message);
          setBanner({ type: "error", message: result.message });
          return;
        }

        if (result.articles) {
          setArticles(result.articles);
        }

        setBanner(
          result.warning ?
            { type: "warning", message: result.warning }
          : { type: "success", message: "Article updated." },
        );
        closeModal();
        router.refresh();
      }
    });
  }, [
    buildWriteInput,
    closeModal,
    modal,
    router,
    validateForm,
  ]);

  const confirmDelete = useCallback(() => {
    if (!modal || modal.mode !== "delete") return;
    const { article } = modal;

    startTransition(async () => {
      const idForDelete = article.id;
      if (process.env.NODE_ENV === "development") {
        console.log("[admin-articles-delete-debug] client: invoking deleteArticleAction", {
          articleId: idForDelete,
        });
      }

      const result = await deleteArticleAction(idForDelete);

      if (process.env.NODE_ENV === "development") {
        console.log("[admin-articles-delete-debug] client: action result", {
          articleId: idForDelete,
          ok: result.ok,
          ...(result.ok ? {} : { message: result.message }),
        });
      }

      if (!result.ok) {
        setBanner({ type: "error", message: result.message });
        return;
      }

      // Only sync list after Supabase delete succeeded and server re-fetched rows.
      if (result.articles) {
        setArticles(result.articles);
      }
      setBanner(
        result.warning ?
          { type: "warning", message: result.warning }
        : { type: "success", message: "Article deleted." },
      );
      closeModal();
      router.refresh();
    });
  }, [closeModal, modal, router]);

  return (
    <div className="space-y-6">
      {banner ? (
        <div
          role="status"
          className={`rounded-2xl border px-4 py-3 text-sm font-medium ${
            banner.type === "success" ?
              "border-emerald-200/80 bg-emerald-50 text-emerald-900"
            : banner.type === "warning" ?
              "border-amber-200/90 bg-amber-50 text-amber-950"
            : "border-red-200/90 bg-red-50 text-red-900"
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <span>{banner.message}</span>
            <button
              type="button"
              onClick={() => setBanner(null)}
              className="shrink-0 rounded-lg px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-slate-600 hover:bg-white/60"
            >
              Dismiss
            </button>
          </div>
        </div>
      ) : null}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-green">
            Content
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
            Knowledge articles
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Create, edit, or remove articles shown on the knowledge base. Slugs
            must stay URL-safe and unique.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center rounded-xl bg-portal-green px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#003d22]"
        >
          Add article
        </button>
      </div>

      {articles.length === 0 && !fetchError ? (
        <div className="rounded-2xl border border-dashed border-slate-200/90 bg-white p-10 text-center shadow-[0_12px_40px_rgba(0,77,38,0.06)]">
          <p className="text-base font-semibold text-slate-800">
            No articles yet
          </p>
          <p className="mt-2 text-sm text-slate-600">
            Add your first knowledge article to populate the list and the public
            knowledge base.
          </p>
        </div>
      ) : null}

      {articles.length > 0 ? (
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_12px_40px_rgba(0,77,38,0.06)]">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200/90 text-left text-sm">
              <thead className="bg-[#f8fafc] text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
                <tr>
                  <th className="px-4 py-3 sm:px-5">Title</th>
                  <th className="px-4 py-3 sm:px-5">Slug</th>
                  <th className="hidden px-4 py-3 lg:table-cell sm:px-5">
                    Summary
                  </th>
                  <th className="hidden px-4 py-3 md:table-cell sm:px-5">
                    Category
                  </th>
                  <th className="px-4 py-3 sm:px-5">Created</th>
                  <th className="px-4 py-3 text-right sm:px-5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {articles.map((article) => (
                  <tr key={article.id} className="align-top hover:bg-slate-50/80">
                    <td className="max-w-[200px] px-4 py-3 font-semibold text-slate-900 sm:px-5">
                      {article.title}
                    </td>
                    <td className="max-w-[160px] break-all px-4 py-3 text-slate-600 sm:px-5">
                      {article.slug}
                    </td>
                    <td className="hidden max-w-md px-4 py-3 text-slate-600 lg:table-cell sm:px-5">
                      <span className="line-clamp-2">{article.summary}</span>
                    </td>
                    <td className="hidden px-4 py-3 text-slate-700 md:table-cell sm:px-5">
                      {displayCategory(article)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600 sm:px-5">
                      {formatDate(article.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right sm:px-5">
                      <div className="flex flex-wrap justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(article)}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-portal-green/40 hover:text-portal-green"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => openDelete(article)}
                          className="rounded-lg border border-red-200/80 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {isPending ? (
        <p className="text-center text-sm font-medium text-slate-500">
          Working…
        </p>
      ) : null}

      {modal?.mode === "create" || modal?.mode === "edit" ? (
        <AdminModal
          title={modal.mode === "create" ? "New article" : "Edit article"}
          description={
            modal.mode === "create" ?
              "Add a new entry to the knowledge base."
            : "Update fields and save changes."
          }
          onClose={closeModal}
        >
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              submitForm();
            }}
          >
            {formError ? (
              <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
                {formError}
              </p>
            ) : null}

            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Title
              </span>
              <input
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none ring-portal-green/20 focus:ring-2"
                value={form.title}
                onChange={(e) => handleFormField("title", e.target.value)}
                autoComplete="off"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Slug
              </span>
              <input
                className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm outline-none ring-portal-green/20 focus:ring-2"
                value={form.slug}
                onChange={(e) => handleFormField("slug", e.target.value)}
                placeholder="url-friendly-slug"
                autoComplete="off"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Category
              </span>
              <select
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none ring-portal-green/20 focus:ring-2"
                value={form.categoryId}
                onChange={(e) => handleFormField("categoryId", e.target.value)}
              >
                <option value="">No category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Summary
              </span>
              <textarea
                rows={3}
                className="w-full resize-y rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none ring-portal-green/20 focus:ring-2"
                value={form.summary}
                onChange={(e) => handleFormField("summary", e.target.value)}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Content
              </span>
              <textarea
                rows={10}
                className="w-full resize-y rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none ring-portal-green/20 focus:ring-2"
                value={form.content}
                onChange={(e) => handleFormField("content", e.target.value)}
              />
            </label>

            <div className="flex flex-wrap justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={closeModal}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="rounded-xl bg-portal-green px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#003d22] disabled:opacity-60"
              >
                {isPending ? "Saving…" : "Save"}
              </button>
            </div>
          </form>
        </AdminModal>
      ) : null}

      {modal?.mode === "delete" ? (
        <AdminModal
          title="Delete article?"
          description={`This will permanently remove “${modal.article.title}”. This action cannot be undone.`}
          onClose={closeModal}
        >
          <div className="flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={closeModal}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={confirmDelete}
              className="rounded-xl bg-red-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:opacity-60"
            >
              {isPending ? "Deleting…" : "Delete"}
            </button>
          </div>
        </AdminModal>
      ) : null}
    </div>
  );
}
