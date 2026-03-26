"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import {
  createArticleAction,
  deleteArticleAction,
  updateArticleAction,
} from "@/app/admin/articles/actions";
import {
  createAnnouncementAction,
  deleteAnnouncementAction,
  updateAnnouncementAction,
} from "@/app/admin/announcements/actions";
import {
  createCompanyAction,
  deleteCompanyAction,
  updateCompanyAction,
} from "@/app/admin/companies/actions";
import {
  createExperienceAction,
  deleteExperienceAction,
  updateExperienceAction,
} from "@/app/admin/experiences/actions";
import {
  createTemplateAction,
  deleteTemplateAction,
  updateTemplateAction,
} from "@/app/admin/templates/actions";
import { AdminEntityForm, AdminFormField } from "@/components/admin/admin-entity-form";
import { AdminModal } from "@/components/admin/admin-modal";
import type {
  Announcement,
  Category,
  Company,
  Experience,
  KnowledgeArticle,
  ResourceTemplate,
} from "@/lib/types/entities";

type EntityKey =
  | "articles"
  | "companies"
  | "templates"
  | "announcements"
  | "experiences";

type FormValues = Record<string, string | boolean>;

type ModalState = {
  entity: EntityKey;
  mode: "create" | "edit" | "delete";
  recordId?: string;
} | null;

type AdminPageClientProps = {
  initialArticles: KnowledgeArticle[];
  initialCompanies: Company[];
  initialTemplates: ResourceTemplate[];
  initialAnnouncements: Announcement[];
  initialExperiences: Experience[];
  articleCategories?: Category[];
  /** When set, show only this content module (used on /admin/[section] routes). */
  entityOnly?: EntityKey;
};

function IconBook({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4 19.5A2.5 2.5 0 016.5 17H20"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconBuilding({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4M9 9v.01M9 12v.01M9 15v.01M9 18v.01"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconFile({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14 2v6h6M16 13H8M16 17H8M10 9H8"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconMegaphone({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M3 11v2a2 2 0 002 2h2l4 4V5l-4 4H5a2 2 0 00-2 2zM15.54 8.46a5 5 0 010 7.07M19.07 4.93a9 9 0 010 14.14"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconUsers({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const acceptanceOptions = [
  { label: "Yes", value: "true" },
  { label: "No", value: "false" },
];

const baseFormConfigs: Record<
  EntityKey,
  {
    singular: string;
    title: string;
    description: string;
    fields: AdminFormField[];
    createEmpty: () => FormValues;
  }
> = {
  articles: {
    singular: "article",
    title: "Knowledge Articles",
    description: "Create and maintain reusable internship guidance.",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, placeholder: "Article title" },
      { name: "slug", label: "Slug", type: "text", placeholder: "article-slug" },
      {
        name: "categoryId",
        label: "Category",
        type: "select",
        required: false,
        options: [],
      },
      { name: "summary", label: "Summary", type: "textarea", required: true, placeholder: "Short article summary" },
      { name: "content", label: "Content", type: "textarea", required: true, placeholder: "Full article content" },
    ],
    createEmpty: () => ({
      title: "",
      slug: "",
      categoryId: "",
      summary: "",
      content: "",
    }),
  },
  companies: {
    singular: "company",
    title: "Company Records",
    description: "Manage company placement records and notes.",
    fields: [
      { name: "name", label: "Company Name", type: "text", required: true, placeholder: "Company name" },
      { name: "industry", label: "Industry", type: "text", required: true, placeholder: "Industry" },
      { name: "location", label: "Location", type: "text", required: true, placeholder: "Location" },
      { name: "contactInfo", label: "Contact Info", type: "text", required: true, placeholder: "Email, phone, or HR contact" },
      {
        name: "previousAcceptance",
        label: "Previous Internship Acceptance",
        type: "select",
        required: true,
        options: acceptanceOptions.map((option) => ({
          label: option.label,
          value: option.value,
        })),
      },
      { name: "notes", label: "Notes and Advice", type: "textarea", required: true, placeholder: "Placement notes and advice" },
    ],
    createEmpty: () => ({
      name: "",
      industry: "",
      location: "",
      contactInfo: "",
      previousAcceptance: "false",
      notes: "",
    }),
  },
  templates: {
    singular: "template",
    title: "Templates",
    description: "Maintain template metadata stored in Supabase.",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, placeholder: "Resource title" },
      { name: "description", label: "Description", type: "textarea", required: true, placeholder: "What this resource is for" },
      { name: "fileUrl", label: "File URL", type: "text", required: true, placeholder: "https://..." },
      { name: "fileType", label: "File Type", type: "text", required: true, placeholder: "pdf, docx, xlsx..." },
    ],
    createEmpty: () => ({
      title: "",
      description: "",
      fileUrl: "",
      fileType: "",
    }),
  },
  announcements: {
    singular: "announcement",
    title: "Announcements",
    description: "Publish training unit notices and reminders.",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, placeholder: "Announcement title" },
      { name: "publishedAt", label: "Published Date", type: "date", required: true },
      { name: "summary", label: "Short Description", type: "textarea", required: true, placeholder: "Notice summary" },
      {
        name: "pinned",
        label: "Pinned Notice",
        type: "checkbox",
        helperText: "Keep this notice near the top of the announcement board.",
      },
      {
        name: "important",
        label: "Important Notice",
        type: "checkbox",
        helperText: "Mark this notice as needing stronger attention.",
      },
    ],
    createEmpty: () => ({
      title: "",
      publishedAt: "",
      summary: "",
      pinned: false,
      important: false,
    }),
  },
  experiences: {
    singular: "experience",
    title: "Student Experiences",
    description: "Capture reusable lessons from previous student placements.",
    fields: [
      { name: "studentName", label: "Student Name", type: "text", required: true, placeholder: "Student name" },
      { name: "companyName", label: "Internship Company", type: "text", required: true, placeholder: "Company name" },
      { name: "role", label: "Role or Department", type: "text", required: true, placeholder: "Role or department" },
      { name: "lessonsLearnt", label: "Lessons Learnt", type: "textarea", required: true, placeholder: "Key lessons from the placement" },
      { name: "challenges", label: "Challenges", type: "textarea", required: true, placeholder: "Main challenges encountered" },
      { name: "advice", label: "Advice for Future Students", type: "textarea", required: true, placeholder: "Practical advice to pass forward" },
      {
        name: "status",
        label: "Status",
        type: "select",
        required: true,
        options: [
          { label: "Draft", value: "draft" },
          { label: "Published", value: "published" },
          { label: "Archived", value: "archived" },
        ],
      },
    ],
    createEmpty: () => ({
      studentName: "",
      companyName: "",
      role: "",
      lessonsLearnt: "",
      challenges: "",
      advice: "",
      status: "published",
    }),
  },
};

const ENTITY_SUMMARY_LABEL: Record<EntityKey, string> = {
  articles: "Knowledge articles",
  companies: "Companies",
  templates: "Templates",
  announcements: "Announce..",
  experiences: "Experiences",
};

export function AdminPageClient({
  initialArticles,
  initialCompanies,
  initialTemplates,
  initialAnnouncements,
  initialExperiences,
  articleCategories = [],
  entityOnly,
}: AdminPageClientProps) {
  const router = useRouter();
  const [isArticleSavePending, startArticleSaveTransition] = useTransition();
  const [isArticleDeletePending, startArticleDeleteTransition] = useTransition();
  const [isAnnouncementPending, startAnnouncementTransition] = useTransition();
  const [isCompanyPending, startCompanyTransition] = useTransition();
  const [isTemplatePending, startTemplateTransition] = useTransition();
  const [isExperiencePending, startExperienceTransition] = useTransition();
  const [articleRecords, setArticleRecords] =
    useState<KnowledgeArticle[]>(initialArticles);
  const [companyRecords, setCompanyRecords] = useState<Company[]>(initialCompanies);
  const [templateRecords, setTemplateRecords] =
    useState<ResourceTemplate[]>(initialTemplates);
  const [announcementRecords, setAnnouncementRecords] =
    useState<Announcement[]>(initialAnnouncements);
  const [experienceRecords, setExperienceRecords] =
    useState<Experience[]>(initialExperiences);
  const [modalState, setModalState] = useState<ModalState>(null);
  const [formValues, setFormValues] = useState<FormValues>({});
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [articleSaveError, setArticleSaveError] = useState<string | null>(null);
  const [announcementActionError, setAnnouncementActionError] = useState<
    string | null
  >(null);
  const [companyActionError, setCompanyActionError] = useState<string | null>(
    null,
  );
  const [templateActionError, setTemplateActionError] = useState<string | null>(
    null,
  );
  const [experienceActionError, setExperienceActionError] = useState<
    string | null
  >(null);
  const [articleDeleteError, setArticleDeleteError] = useState<string | null>(
    null,
  );

  useEffect(() => {
    setArticleRecords(initialArticles);
  }, [initialArticles]);

  useEffect(() => {
    setAnnouncementRecords(initialAnnouncements);
  }, [initialAnnouncements]);

  useEffect(() => {
    setCompanyRecords(initialCompanies);
  }, [initialCompanies]);

  useEffect(() => {
    setTemplateRecords(initialTemplates);
  }, [initialTemplates]);

  useEffect(() => {
    setExperienceRecords(initialExperiences);
  }, [initialExperiences]);

  const formConfigs = useMemo(
    () => ({
      ...baseFormConfigs,
      articles: {
        ...baseFormConfigs.articles,
        fields: baseFormConfigs.articles.fields.map((field) =>
          field.name === "categoryId"
            ? {
                ...field,
                options: articleCategories.map((category) => ({
                  label: category.name,
                  value: category.id,
                })),
              }
            : field,
        ),
        createEmpty: () => ({
          title: "",
          slug: "",
          categoryId: articleCategories[0]?.id ?? "",
          summary: "",
          content: "",
        }),
      },
    }),
    [articleCategories],
  );

  const recordsByEntity = {
    articles: articleRecords,
    companies: companyRecords,
    templates: templateRecords,
    announcements: announcementRecords,
    experiences: experienceRecords,
  };

  const articleCategoryNameById = useMemo(() => {
    const map = new Map<string, string>();
    articleCategories.forEach((category) => {
      map.set(category.id, category.name);
    });
    return map;
  }, [articleCategories]);

  function displayArticleCategory(article: KnowledgeArticle) {
    const byId = article.categoryId
      ? articleCategoryNameById.get(article.categoryId)
      : undefined;

    if (byId) {
      return byId;
    }

    if (article.category && article.category !== article.categoryId) {
      return article.category;
    }

    return "Uncategorized";
  }

  const summaryCards = useMemo(
    () => [
      {
        label: "Knowledge articles",
        value: articleRecords.length,
        hint: "Guidance & policies",
        Icon: IconBook,
      },
      {
        label: "Companies",
        value: companyRecords.length,
        hint: "Placement records",
        Icon: IconBuilding,
      },
      {
        label: "Templates",
        value: templateRecords.length,
        hint: "Downloads & resources",
        Icon: IconFile,
      },
      {
        label: "Announce..",
        value: announcementRecords.length,
        hint: "Notices & updates",
        Icon: IconMegaphone,
      },
      {
        label: "Experiences",
        value: experienceRecords.length,
        hint: "Student stories",
        Icon: IconUsers,
      },
    ],
    [
      articleRecords.length,
      companyRecords.length,
      templateRecords.length,
      announcementRecords.length,
      experienceRecords.length,
    ],
  );

  const totalContentItems = useMemo(
    () =>
      articleRecords.length +
      companyRecords.length +
      templateRecords.length +
      announcementRecords.length +
      experienceRecords.length,
    [
      articleRecords.length,
      companyRecords.length,
      templateRecords.length,
      announcementRecords.length,
      experienceRecords.length,
    ],
  );

  const quickLinks = [
    { href: "/knowledge-base", label: "Knowledge Hub" },
    { href: "/companies", label: "Companies" },
    { href: "/templates", label: "Templates" },
    { href: "/announcements", label: "Announcements" },
    { href: "/experiences", label: "Experiences" },
  ] as const;

  const managementSections = [
    {
      id: "articles" as const,
      title: "Knowledge Articles",
      description: "Manage reusable internship guidance and official knowledge.",
      headers: ["Title", "Category", "Updated"],
      rows: articleRecords.map((article) => ({
        id: article.id,
        cells: [article.title, displayArticleCategory(article), article.updatedAt],
      })),
    },
    {
      id: "companies" as const,
      title: "Company Records",
      description:
        "Maintain company placement records, notes, and acceptance history.",
      headers: ["Company", "Industry", "Location"],
      rows: companyRecords.map((company) => ({
        id: company.id,
        cells: [company.name, company.industry, company.location],
      })),
    },
    {
      id: "templates" as const,
      title: "Templates",
      description: "Organise downloadable resources and support documents.",
      headers: ["Title", "Category", "Type"],
      rows: templateRecords.map((template) => ({
        id: template.id,
        cells: [template.title, template.category, template.type],
      })),
    },
    {
      id: "announcements" as const,
      title: "Announcements",
      description: "Publish notices, reminders, and important student updates.",
      headers: ["Title", "Date", "Priority"],
      rows: announcementRecords.map((announcement) => ({
        id: announcement.id,
        cells: [
          announcement.title,
          announcement.publishedAt,
          announcement.important
            ? "Important"
            : announcement.pinned
              ? "Pinned"
              : "Standard",
        ],
      })),
    },
    {
      id: "experiences" as const,
      title: "Student Experiences",
      description:
        "Capture internship lessons and advice from previous students.",
      headers: ["Student", "Company", "Role"],
      rows: experienceRecords.map((experience) => ({
        id: experience.id,
        cells: [experience.studentName, experience.company, experience.role],
      })),
    },
  ];

  const visibleSections = entityOnly
    ? managementSections.filter((s) => s.id === entityOnly)
    : managementSections;

  const summaryCardsForView = entityOnly
    ? summaryCards.filter(
        (c) => c.label === ENTITY_SUMMARY_LABEL[entityOnly],
      )
    : summaryCards;

  function closeModal() {
    setModalState(null);
    setFormValues({});
    setFormErrors({});
    setArticleSaveError(null);
    setAnnouncementActionError(null);
    setCompanyActionError(null);
    setTemplateActionError(null);
    setExperienceActionError(null);
    setArticleDeleteError(null);
  }

  function openCreate(entity: EntityKey) {
    setArticleSaveError(null);
    setAnnouncementActionError(null);
    setCompanyActionError(null);
    setTemplateActionError(null);
    setExperienceActionError(null);
    setModalState({ entity, mode: "create" });
    setFormValues(formConfigs[entity].createEmpty());
    setFormErrors({});
  }

  function openEdit(entity: EntityKey, recordId: string) {
    const record = recordsByEntity[entity].find((item) => item.id === recordId);

    if (!record) {
      return;
    }

    setArticleSaveError(null);
    setAnnouncementActionError(null);
    setCompanyActionError(null);
    setTemplateActionError(null);
    setExperienceActionError(null);
    setModalState({ entity, mode: "edit", recordId });
    setFormValues(buildFormValues(entity, record));
    setFormErrors({});
  }

  function openDelete(entity: EntityKey, recordId: string) {
    setArticleDeleteError(null);
    setAnnouncementActionError(null);
    setCompanyActionError(null);
    setTemplateActionError(null);
    setExperienceActionError(null);
    setModalState({ entity, mode: "delete", recordId });
    setFormErrors({});
  }

  function buildFormValues(
    entity: EntityKey,
    record:
      | KnowledgeArticle
      | Company
      | ResourceTemplate
      | Announcement
      | Experience,
  ): FormValues {
    switch (entity) {
      case "articles": {
        const article = record as KnowledgeArticle;
        const categoryId = articleCategories.some(
          (category) => category.id === article.categoryId,
        )
          ? article.categoryId
          : (articleCategories[0]?.id ?? "");
        return {
          title: article.title,
          slug: article.slug,
          categoryId,
          summary: article.summary,
          content: article.content,
        };
      }
      case "companies": {
        const company = record as Company;
        return {
          name: company.name,
          industry: company.industry,
          location: company.location,
          contactInfo: company.contactInfo ?? "",
          previousAcceptance:
            company.previousInternshipAcceptance.toLowerCase() === "yes"
              ? "true"
              : "false",
          notes: company.notes,
        };
      }
      case "templates": {
        const template = record as ResourceTemplate;
        return {
          title: template.title,
          description: template.description,
          fileUrl: template.href,
          fileType: template.type,
        };
      }
      case "announcements": {
        const announcement = record as Announcement;
        return {
          title: announcement.title,
          summary: announcement.summary,
          publishedAt: announcement.publishedAt,
          pinned: Boolean(announcement.pinned),
          important: Boolean(announcement.important),
        };
      }
      case "experiences": {
        const experience = record as Experience;
        return {
          studentName: experience.studentName,
          companyName: experience.company,
          role: experience.role,
          lessonsLearnt: experience.lessonsLearnt,
          challenges: experience.challengesFaced,
          advice: experience.advice,
          status:
            (experience.status ?? "").toLowerCase() === "draft" ||
            (experience.status ?? "").toLowerCase() === "published" ||
            (experience.status ?? "").toLowerCase() === "archived"
              ? (experience.status ?? "").toLowerCase()
              : "published",
        };
      }
    }
  }

  function validateFields(entity: EntityKey) {
    const errors: Record<string, string> = {};

    formConfigs[entity].fields.forEach((field) => {
      if (!field.required) {
        return;
      }

      const value = formValues[field.name];

      if (field.type === "checkbox") {
        return;
      }

      if (typeof value !== "string" || value.trim().length === 0) {
        errors[field.name] = `${field.label} is required.`;
      }
    });

    return errors;
  }

  function normalizeString(name: string) {
    const value = formValues[name];
    return typeof value === "string" ? value.trim() : "";
  }

  function normalizeBoolean(name: string, fallback = false) {
    const value = formValues[name];
    if (typeof value === "boolean") return value;
    if (typeof value === "string") {
      const lowered = value.trim().toLowerCase();
      if (lowered === "true" || lowered === "yes") return true;
      if (lowered === "false" || lowered === "no") return false;
    }
    return fallback;
  }

  function buildRecord(entity: EntityKey, recordId?: string) {
    const generatedId = recordId ?? `${entity}-${Date.now()}`;

    switch (entity) {
      case "articles": {
        const categoryId = normalizeString("categoryId");
        const categoryName =
          articleCategories.find((category) => category.id === categoryId)?.name ??
          "";

        return {
          id: generatedId,
          title: normalizeString("title"),
          slug: normalizeString("slug"),
          categoryId,
          category: categoryName,
          summary: normalizeString("summary"),
          content: normalizeString("content"),
          updatedAt: normalizeString("updatedAt"),
          readTime: normalizeString("readTime"),
        } satisfies KnowledgeArticle;
      }
      case "companies":
        return {
          id: generatedId,
          name: normalizeString("name"),
          industry: normalizeString("industry"),
          location: normalizeString("location"),
          contactInfo: normalizeString("contactInfo"),
          previousInternshipAcceptance: normalizeBoolean("previousAcceptance")
            ? "Yes"
            : "No",
          notes: normalizeString("notes"),
        } satisfies Company;
      case "templates":
        return {
          id: generatedId,
          title: normalizeString("title"),
          description: normalizeString("description"),
          category: "Template",
          type: normalizeString("fileType"),
          href: normalizeString("fileUrl"),
          actionLabel: "View",
        } satisfies ResourceTemplate;
      case "announcements":
        return {
          id: generatedId,
          title: normalizeString("title"),
          summary: normalizeString("summary"),
          publishedAt: normalizeString("publishedAt"),
          pinned: Boolean(formValues.pinned),
          important: Boolean(formValues.important),
        } satisfies Announcement;
      case "experiences":
        return {
          id: generatedId,
          studentName: normalizeString("studentName"),
          company: normalizeString("companyName"),
          role: normalizeString("role"),
          lessonsLearnt: normalizeString("lessonsLearnt"),
          challengesFaced: normalizeString("challenges"),
          advice: normalizeString("advice"),
          status: normalizeString("status"),
        } satisfies Experience;
    }
  }

  function handleSave() {
    if (!modalState || modalState.mode === "delete") {
      return;
    }

    const errors = validateFields(modalState.entity);
    setFormErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    if (modalState.entity === "articles") {
      const categoryId = normalizeString("categoryId");
      if (
        categoryId &&
        !articleCategories.some((category) => category.id === categoryId)
      ) {
        setArticleSaveError(
          "Select a valid category from the database or leave it empty.",
        );
        return;
      }

      setArticleSaveError(null);

      const input = {
        title: normalizeString("title"),
        slug: normalizeString("slug"),
        summary: normalizeString("summary"),
        content: normalizeString("content"),
        categoryId: categoryId || undefined,
      };

      startArticleSaveTransition(async () => {
        const result =
          modalState.mode === "create"
            ? await createArticleAction(input)
            : await updateArticleAction(modalState.recordId ?? "", input);

        if (!result.ok) {
          setArticleSaveError(result.message);
          return;
        }

        if (result.articles) {
          setArticleRecords(result.articles);
        }

        closeModal();
        router.refresh();
      });
      return;
    }

    if (modalState.entity === "announcements") {
      setAnnouncementActionError(null);

      const input = {
        title: normalizeString("title"),
        content: normalizeString("summary"),
        isImportant: Boolean(formValues.important),
      };

      startAnnouncementTransition(async () => {
        const result =
          modalState.mode === "create"
            ? await createAnnouncementAction(input)
            : await updateAnnouncementAction(modalState.recordId ?? "", input);

        if (!result.ok) {
          setAnnouncementActionError(result.message);
          return;
        }

        if (result.announcements) {
          setAnnouncementRecords(result.announcements);
        }

        closeModal();
        router.refresh();
      });
      return;
    }

    if (modalState.entity === "companies") {
      setCompanyActionError(null);

      const input = {
        name: normalizeString("name"),
        industry: normalizeString("industry"),
        location: normalizeString("location"),
        contactInfo: normalizeString("contactInfo"),
        notes: normalizeString("notes"),
        previousAcceptance: normalizeBoolean("previousAcceptance"),
      };

      startCompanyTransition(async () => {
        const result =
          modalState.mode === "create"
            ? await createCompanyAction(input)
            : await updateCompanyAction(modalState.recordId ?? "", input);

        if (!result.ok) {
          setCompanyActionError(result.message);
          return;
        }

        if (result.companies) {
          setCompanyRecords(result.companies);
        }

        closeModal();
        router.refresh();
      });
      return;
    }

    if (modalState.entity === "templates") {
      setTemplateActionError(null);

      const input = {
        title: normalizeString("title"),
        description: normalizeString("description"),
        fileUrl: normalizeString("fileUrl"),
        fileType: normalizeString("fileType"),
      };

      startTemplateTransition(async () => {
        const result =
          modalState.mode === "create"
            ? await createTemplateAction(input)
            : await updateTemplateAction(modalState.recordId ?? "", input);

        if (!result.ok) {
          setTemplateActionError(result.message);
          return;
        }

        if (result.templates) {
          setTemplateRecords(result.templates);
        }

        closeModal();
        router.refresh();
      });
      return;
    }

    if (modalState.entity === "experiences") {
      setExperienceActionError(null);

      const input = {
        studentName: normalizeString("studentName"),
        companyName: normalizeString("companyName"),
        role: normalizeString("role"),
        lessonsLearnt: normalizeString("lessonsLearnt"),
        challenges: normalizeString("challenges"),
        advice: normalizeString("advice"),
          status: normalizeString("status"),
      };

      startExperienceTransition(async () => {
        const result =
          modalState.mode === "create"
            ? await createExperienceAction(input)
            : await updateExperienceAction(modalState.recordId ?? "", input);

        if (!result.ok) {
          setExperienceActionError(result.message);
          return;
        }

        if (result.experiences) {
          setExperienceRecords(result.experiences);
        }

        closeModal();
        router.refresh();
      });
      return;
    }

    closeModal();
  }

  function handleDelete() {
    if (!modalState || modalState.mode !== "delete" || !modalState.recordId) {
      return;
    }

    if (modalState.entity === "articles") {
      const id = modalState.recordId!;
      setArticleDeleteError(null);
      startArticleDeleteTransition(async () => {
        const result = await deleteArticleAction(id);
        if (!result.ok) {
          setArticleDeleteError(result.message);
          return;
        }
        if (result.articles) {
          setArticleRecords(result.articles);
        }
        closeModal();
        router.refresh();
      });
      return;
    }

    if (modalState.entity === "announcements") {
      const id = modalState.recordId!;
      setAnnouncementActionError(null);
      startAnnouncementTransition(async () => {
        const result = await deleteAnnouncementAction(id);
        if (!result.ok) {
          setAnnouncementActionError(result.message);
          return;
        }
        if (result.announcements) {
          setAnnouncementRecords(result.announcements);
        }
        closeModal();
        router.refresh();
      });
      return;
    }

    if (modalState.entity === "companies") {
      const id = modalState.recordId!;
      setCompanyActionError(null);
      startCompanyTransition(async () => {
        const result = await deleteCompanyAction(id);
        if (!result.ok) {
          setCompanyActionError(result.message);
          return;
        }
        if (result.companies) {
          setCompanyRecords(result.companies);
        }
        closeModal();
        router.refresh();
      });
      return;
    }

    if (modalState.entity === "experiences") {
      const id = modalState.recordId!;
      setExperienceActionError(null);
      startExperienceTransition(async () => {
        const result = await deleteExperienceAction(id);
        if (!result.ok) {
          setExperienceActionError(result.message);
          return;
        }
        if (result.experiences) {
          setExperienceRecords(result.experiences);
        }
        closeModal();
        router.refresh();
      });
      return;
    }

    if (modalState.entity === "templates") {
      const id = modalState.recordId!;
      setTemplateActionError(null);
      startTemplateTransition(async () => {
        const result = await deleteTemplateAction(id);
        if (!result.ok) {
          setTemplateActionError(result.message);
          return;
        }
        if (result.templates) {
          setTemplateRecords(result.templates);
        }
        closeModal();
        router.refresh();
      });
      return;
    }

    closeModal();
  }

  const deleteModalDescription =
    modalState?.mode === "delete" ?
      modalState.entity === "articles"
        ? "This permanently removes the article from the database (Supabase). It cannot be undone."
      : modalState.entity === "announcements"
        ? "This permanently removes the announcement from the database (Supabase). It cannot be undone."
      : modalState.entity === "companies"
        ? "This permanently removes the company from the database (Supabase). It cannot be undone."
      : modalState.entity === "experiences"
        ? "This permanently removes the experience from the database (Supabase). It cannot be undone."
      : modalState.entity === "templates"
        ? "This permanently removes the template from the database (Supabase). It cannot be undone."
      : "This only updates the preview list on this screen. Database deletes for this section are not wired here yet."
    : "";

  const activeRecord =
    modalState && modalState.recordId
      ? recordsByEntity[modalState.entity].find(
          (item) => item.id === modalState.recordId,
        )
      : null;

  function getRecordLabel() {
    if (!activeRecord || !modalState) {
      return "";
    }

    switch (modalState.entity) {
      case "articles":
        return (activeRecord as KnowledgeArticle).title;
      case "companies":
        return (activeRecord as Company).name;
      case "templates":
        return (activeRecord as ResourceTemplate).title;
      case "announcements":
        return (activeRecord as Announcement).title;
      case "experiences":
        return (activeRecord as Experience).studentName;
    }
  }

  return (
    <div className="space-y-0">
      <div className="relative z-10 pb-4 pt-0 sm:pb-8">
        <div className="space-y-10">
          {!entityOnly ? (
              <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_12px_40px_rgba(0,77,38,0.06)] sm:p-8">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-green">
                      System overview
                    </p>
                    <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-[1.65rem]">
                      Content inventory
                    </h2>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                      Counts reflect what is loaded from Supabase for this session.
                      Use the shortcuts to preview how students see each area.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="rounded-2xl border border-portal-green/15 bg-gradient-to-br from-portal-green/[0.06] to-transparent px-6 py-4 text-center">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                        Total records
                      </p>
                      <p className="mt-1 text-3xl font-extrabold tabular-nums text-portal-green">
                        {totalContentItems}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap gap-2 border-t border-slate-200/80 pt-6">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Public pages
                  </span>
                  <div className="flex w-full flex-wrap gap-2 sm:ml-auto sm:w-auto">
                    {quickLinks.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="rounded-full border border-slate-200/90 bg-[#f8fafc] px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-portal-green/30 hover:bg-white hover:text-portal-green"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </section>
          ) : null}

          <section
            className={
              entityOnly
                ? "grid max-w-lg gap-5"
                : "grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
            }
          >
            {summaryCardsForView.map((stat) => {
              const Icon = stat.Icon;
              const isAnnouncementsOrExperiences =
                stat.label === "Announce.." ||
                stat.label === "Experiences";

              if (isAnnouncementsOrExperiences) {
                return (
                  <article
                    key={stat.label}
                    className="group relative overflow-visible rounded-2xl border border-slate-200/90 bg-white p-5 pl-4 shadow-[0_12px_40px_rgba(0,77,38,0.05)] transition hover:border-portal-green/20 hover:shadow-[0_16px_44px_rgba(0,77,38,0.08)]"
                  >
                    <span
                      className="absolute right-3 top-5 z-10 flex h-11 w-11 items-center justify-center rounded-xl bg-portal-green/[0.08] text-portal-green shadow-sm transition group-hover:bg-portal-green/[0.12]"
                      aria-hidden
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="max-w-[calc(100%-3.25rem)] pr-1">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                        {stat.label}
                      </p>
                      <p className="mt-2 text-3xl font-extrabold tabular-nums text-slate-900">
                        {stat.value}
                      </p>
                      <p className="mt-2 text-xs text-slate-500">{stat.hint}</p>
                    </div>
                  </article>
                );
              }

              return (
                <article
                  key={stat.label}
                  className="group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_12px_40px_rgba(0,77,38,0.05)] transition hover:border-portal-green/20 hover:shadow-[0_16px_44px_rgba(0,77,38,0.08)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                        {stat.label}
                      </p>
                      <p className="mt-2 text-3xl font-extrabold tabular-nums text-slate-900">
                        {stat.value}
                      </p>
                      <p className="mt-2 text-xs text-slate-500">{stat.hint}</p>
                    </div>
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-portal-green/[0.08] text-portal-green transition group-hover:bg-portal-green/[0.12]">
                      <Icon className="h-5 w-5" />
                    </span>
                  </div>
                </article>
              );
            })}
          </section>

          <section
            className={
              entityOnly
                ? "space-y-8"
                : "grid gap-8 xl:grid-cols-[minmax(0,280px)_minmax(0,1fr)] xl:gap-10"
            }
          >
            {!entityOnly ? (
            <aside className="h-fit space-y-6 xl:sticky xl:top-24">
              <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_12px_40px_rgba(0,77,38,0.06)]">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-green">
                  Jump to section
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  Anchor links for faster editing workflows.
                </p>
                <nav className="mt-5 space-y-1.5" aria-label="Admin sections">
                  {managementSections.map((section) => (
                    <a
                      key={section.id}
                      href={`#${section.id}`}
                      className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-[#f8fafc] hover:text-portal-green"
                    >
                      {section.title}
                    </a>
                  ))}
                </nav>
              </div>

              <div className="rounded-2xl border border-slate-200/90 bg-gradient-to-b from-white to-[#f8fafc] p-6 shadow-[0_12px_40px_rgba(0,77,38,0.05)]">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-portal-green">
                  Quick actions
                </p>
                <div className="mt-4 grid gap-3">
                  <button
                    type="button"
                    onClick={() => openCreate("articles")}
                    className="w-full rounded-xl bg-portal-green px-4 py-3 text-sm font-bold uppercase tracking-wide text-white shadow-md shadow-portal-green/20 transition hover:bg-portal-green-dark"
                  >
                    New article
                  </button>
                  <button
                    type="button"
                    onClick={() => openCreate("announcements")}
                    className="w-full rounded-xl border border-slate-200/90 bg-white px-4 py-3 text-sm font-semibold text-slate-800 transition hover:border-portal-green/25 hover:text-portal-green"
                  >
                    New announcement
                  </button>
                </div>
              </div>
            </aside>
            ) : null}

            <div className="min-w-0 space-y-8">
              {visibleSections.map((section) => (
                <section
                  key={section.id}
                  id={section.id}
                  className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_12px_40px_rgba(0,77,38,0.06)] sm:p-8"
                >
                  <div className="flex flex-col gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
                    <div className="min-w-0 flex-1 pr-2">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                        Content module
                      </p>
                      <h2 className="mt-1 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                        {section.title}
                      </h2>
                      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                        {section.description}
                      </p>
                    </div>
                    <div className="flex w-full shrink-0 flex-nowrap items-center justify-end gap-2 sm:ml-2 sm:w-auto sm:pl-3 md:ml-4 md:pl-4">
                      <button
                        type="button"
                        onClick={() => openCreate(section.id)}
                        className="whitespace-nowrap rounded-xl bg-portal-green px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-portal-green-dark sm:px-4"
                      >
                        Add
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          section.rows[0] && openEdit(section.id, section.rows[0].id)
                        }
                        className="whitespace-nowrap rounded-xl border border-slate-200/90 bg-[#f8fafc] px-3 py-2 text-sm font-semibold text-slate-800 transition hover:border-portal-green/25 hover:text-portal-green sm:px-4"
                      >
                        Edit first
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          section.rows[0] &&
                          openDelete(section.id, section.rows[0].id)
                        }
                        className="whitespace-nowrap rounded-xl border border-red-200/90 bg-red-50/90 px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100 sm:px-4"
                      >
                        Delete first
                      </button>
                    </div>
                  </div>

                  <div className="mt-6 overflow-hidden rounded-xl border border-slate-200/80 bg-[#fafbfc]">
                    <div className="grid grid-cols-1 border-b border-slate-200/90 bg-slate-50/90 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-600 md:grid-cols-[1.4fr_1fr_0.8fr_180px]">
                      {section.headers.map((header) => (
                        <div key={header} className="px-4 py-3">
                          {header}
                        </div>
                      ))}
                      <div className="px-4 py-3">Actions</div>
                    </div>

                    {section.rows.length === 0 ? (
                      <p className="px-4 py-8 text-center text-sm text-slate-500">
                        No records yet. Add one to populate this list.
                      </p>
                    ) : (
                      section.rows.slice(0, 5).map((row, index) => (
                        <div
                          key={`${section.id}-${row.id}`}
                          className={`grid grid-cols-1 md:grid-cols-[1.4fr_1fr_0.8fr_180px] ${
                            index > 0 ? "border-t border-slate-200/80 bg-white" : "bg-white"
                          }`}
                        >
                          {row.cells.map((cell, cellIndex) => (
                            <div
                              key={`${section.id}-${row.id}-${cellIndex}`}
                              className="px-4 py-3.5 text-sm text-slate-800"
                            >
                              <span className="line-clamp-2">{cell}</span>
                            </div>
                          ))}
                          <div className="flex flex-wrap items-center gap-2 px-4 py-3">
                            <button
                              type="button"
                              onClick={() => openEdit(section.id, row.id)}
                              className="rounded-lg border border-slate-200/90 bg-white px-3 py-1.5 text-xs font-semibold text-portal-green transition hover:border-portal-green/30"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => openDelete(section.id, row.id)}
                              className="rounded-lg border border-red-200/90 bg-red-50/90 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <p className="mt-4 text-xs text-slate-500">
                    Showing{" "}
                    {section.rows.length === 0
                      ? 0
                      : Math.min(section.rows.length, 5)}{" "}
                    of {section.rows.length} record
                    {section.rows.length === 1 ? "" : "s"}.
                  </p>
                </section>
              ))}
            </div>
          </section>
        </div>
      </div>

      {modalState ? (
        modalState.mode === "delete" ? (
          <AdminModal
            title={`Delete ${formConfigs[modalState.entity].singular}`}
            description={deleteModalDescription}
            onClose={closeModal}
          >
            <div className="space-y-6">
              <div className="rounded-[1.4rem] border border-red-200 bg-red-50 p-5">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-red-600">
                  Confirm Delete
                </p>
                <p className="mt-3 text-sm leading-7 text-slate-700">
                  {modalState.entity === "articles" ?
                    <>
                      You are about to delete this knowledge article from
                      Supabase. The list will refresh from the database after a
                      successful delete.
                    </>
                  : modalState.entity === "announcements" ?
                    <>
                      You are about to delete this announcement from Supabase.
                      The list will refresh from the database after a successful
                      delete.
                    </>
                  : modalState.entity === "companies" ?
                    <>
                      You are about to delete this company from Supabase. The
                      list will refresh from the database after a successful
                      delete.
                    </>
                  : modalState.entity === "experiences" ?
                    <>
                      You are about to delete this experience from Supabase. The
                      list will refresh from the database after a successful
                      delete.
                    </>
                  : modalState.entity === "templates" ?
                    <>
                      You are about to delete this template from Supabase. The
                      list will refresh from the database after a successful
                      delete.
                    </>
                  : <>
                      You are about to remove this{" "}
                      {formConfigs[modalState.entity].singular} from this
                      dashboard preview only. Changes are not saved to the
                      database for this content type yet.
                    </>
                  }
                </p>
                {activeRecord ? (
                  <p className="mt-3 text-sm font-semibold text-brand-ink">
                    Selected record: {getRecordLabel()}
                  </p>
                ) : null}
                {(modalState.entity === "articles" && articleDeleteError) ||
                (modalState.entity === "announcements" &&
                  announcementActionError) ||
                (modalState.entity === "companies" && companyActionError) ||
                (modalState.entity === "templates" && templateActionError) ||
                (modalState.entity === "experiences" &&
                  experienceActionError) ? (
                  <p
                    role="alert"
                    className="mt-4 rounded-xl border border-red-300 bg-white px-3 py-2 text-sm font-medium text-red-800"
                  >
                    {modalState.entity === "articles"
                      ? articleDeleteError
                      : modalState.entity === "companies"
                        ? companyActionError
                      : modalState.entity === "templates"
                        ? templateActionError
                      : modalState.entity === "experiences"
                        ? experienceActionError
                      : announcementActionError}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-full border border-slate-200/90 bg-[#f8fafc] px-5 py-3 text-sm font-semibold text-slate-800 transition hover:border-portal-green/25 hover:text-portal-green"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={
                    (modalState.entity === "articles" && isArticleDeletePending) ||
                    (modalState.entity === "companies" && isCompanyPending) ||
                    (modalState.entity === "templates" && isTemplatePending) ||
                    (modalState.entity === "experiences" && isExperiencePending) ||
                    (modalState.entity === "announcements" &&
                      isAnnouncementPending)
                  }
                  onClick={handleDelete}
                  className="rounded-full border border-red-200 bg-red-50 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {(modalState.entity === "articles" && isArticleDeletePending) ||
                  (modalState.entity === "companies" && isCompanyPending) ||
                  (modalState.entity === "templates" && isTemplatePending) ||
                  (modalState.entity === "experiences" && isExperiencePending) ||
                  (modalState.entity === "announcements" &&
                    isAnnouncementPending) ?
                    "Deleting…"
                  : "Delete Record"}
                </button>
              </div>
            </div>
          </AdminModal>
        ) : (
          <AdminModal
            title={`${
              modalState.mode === "create" ? "Create" : "Edit"
            } ${formConfigs[modalState.entity].singular}`}
            description={formConfigs[modalState.entity].description}
            onClose={closeModal}
          >
            {(modalState.entity === "articles" && articleSaveError) ||
            (modalState.entity === "announcements" &&
              announcementActionError) ||
            (modalState.entity === "companies" && companyActionError) ||
            (modalState.entity === "templates" && templateActionError) ||
            (modalState.entity === "experiences" && experienceActionError) ? (
              <div
                role="alert"
                className="mb-5 rounded-[1.2rem] border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
              >
                {modalState.entity === "articles"
                  ? articleSaveError
                  : modalState.entity === "companies"
                    ? companyActionError
                  : modalState.entity === "templates"
                    ? templateActionError
                  : modalState.entity === "experiences"
                    ? experienceActionError
                  : announcementActionError}
              </div>
            ) : null}
            <AdminEntityForm
              fields={formConfigs[modalState.entity].fields}
              values={formValues}
              errors={formErrors}
              submitLabel={
                (modalState.entity === "articles" && isArticleSavePending) ||
                (modalState.entity === "companies" && isCompanyPending) ||
                (modalState.entity === "templates" && isTemplatePending) ||
                (modalState.entity === "experiences" && isExperiencePending) ||
                (modalState.entity === "announcements" && isAnnouncementPending)
                  ? "Saving..."
                  : modalState.mode === "create"
                    ? "Create Record"
                    : "Save Changes"
              }
              onChange={(name, value) =>
                setFormValues((current) => ({ ...current, [name]: value }))
              }
              onCancel={closeModal}
              onSubmit={handleSave}
            />
          </AdminModal>
        )
      ) : null}
    </div>
  );
}
