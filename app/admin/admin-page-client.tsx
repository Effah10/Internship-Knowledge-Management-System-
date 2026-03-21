"use client";

import { useState } from "react";
import { AdminEntityForm, AdminFormField } from "@/components/admin/admin-entity-form";
import { AdminModal } from "@/components/admin/admin-modal";
import { PageHeader } from "@/components/layout/page-header";
import {
  categories,
} from "@/data/mock-data";
import type {
  Announcement,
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
};

const acceptanceOptions = [
  "Yes, regularly",
  "Yes, occasionally",
  "Limited intake",
  "Not confirmed",
];

const resourceCategories = [
  "CV Template",
  "Cover Letter Template",
  "Internship Report Guide",
  "Request Letter Sample",
  "Logbook Guide",
];

const resourceTypes = ["DOCX", "PDF Guide", "XLSX", "Template"];
const resourceActions = ["Download", "View"];

const formConfigs: Record<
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
      { name: "slug", label: "Slug", type: "text", required: true, placeholder: "article-slug" },
      {
        name: "categoryId",
        label: "Category",
        type: "select",
        required: true,
        options: categories.map((category) => ({
          label: category.name,
          value: category.id,
        })),
      },
      { name: "updatedAt", label: "Updated Date", type: "date", required: true },
      { name: "readTime", label: "Read Time", type: "text", required: true, placeholder: "e.g. 4 min read" },
      { name: "summary", label: "Summary", type: "textarea", required: true, placeholder: "Short article summary" },
      { name: "content", label: "Content", type: "textarea", required: true, placeholder: "Full article content" },
    ],
    createEmpty: () => ({
      title: "",
      slug: "",
      categoryId: "",
      updatedAt: "",
      readTime: "",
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
      {
        name: "previousInternshipAcceptance",
        label: "Previous Internship Acceptance",
        type: "select",
        required: true,
        options: acceptanceOptions.map((option) => ({
          label: option,
          value: option,
        })),
      },
      { name: "notes", label: "Notes and Advice", type: "textarea", required: true, placeholder: "Placement notes and advice" },
    ],
    createEmpty: () => ({
      name: "",
      industry: "",
      location: "",
      previousInternshipAcceptance: "",
      notes: "",
    }),
  },
  templates: {
    singular: "template",
    title: "Templates",
    description: "Maintain student templates and downloadable resources.",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, placeholder: "Resource title" },
      {
        name: "category",
        label: "Category",
        type: "select",
        required: true,
        options: resourceCategories.map((category) => ({
          label: category,
          value: category,
        })),
      },
      {
        name: "type",
        label: "Type",
        type: "select",
        required: true,
        options: resourceTypes.map((type) => ({
          label: type,
          value: type,
        })),
      },
      { name: "href", label: "Resource Path", type: "text", required: true, placeholder: "/resources/file-name.docx" },
      {
        name: "actionLabel",
        label: "Action Label",
        type: "select",
        required: true,
        options: resourceActions.map((action) => ({
          label: action,
          value: action,
        })),
      },
      { name: "description", label: "Description", type: "textarea", required: true, placeholder: "What this resource is for" },
    ],
    createEmpty: () => ({
      title: "",
      category: "",
      type: "",
      href: "",
      actionLabel: "",
      description: "",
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
      { name: "company", label: "Internship Company", type: "text", required: true, placeholder: "Company name" },
      { name: "role", label: "Role or Department", type: "text", required: true, placeholder: "Role or department" },
      { name: "lessonsLearnt", label: "Lessons Learnt", type: "textarea", required: true, placeholder: "Key lessons from the placement" },
      { name: "challengesFaced", label: "Challenges Faced", type: "textarea", required: true, placeholder: "Main challenges encountered" },
      { name: "advice", label: "Advice for Future Students", type: "textarea", required: true, placeholder: "Practical advice to pass forward" },
    ],
    createEmpty: () => ({
      studentName: "",
      company: "",
      role: "",
      lessonsLearnt: "",
      challengesFaced: "",
      advice: "",
    }),
  },
};

export function AdminPageClient({
  initialArticles,
  initialCompanies,
  initialTemplates,
  initialAnnouncements,
  initialExperiences,
}: AdminPageClientProps) {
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

  const recordsByEntity = {
    articles: articleRecords,
    companies: companyRecords,
    templates: templateRecords,
    announcements: announcementRecords,
    experiences: experienceRecords,
  };

  const summaryCards = [
    { label: "Total Articles", value: articleRecords.length.toString() },
    { label: "Companies", value: companyRecords.length.toString() },
    { label: "Templates", value: templateRecords.length.toString() },
    { label: "Announcements", value: announcementRecords.length.toString() },
    { label: "Experiences", value: experienceRecords.length.toString() },
  ];

  const managementSections = [
    {
      id: "articles" as const,
      title: "Knowledge Articles",
      description: "Manage reusable internship guidance and official knowledge.",
      headers: ["Title", "Category", "Updated"],
      rows: articleRecords.map((article) => ({
        id: article.id,
        cells: [article.title, article.category, article.updatedAt],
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

  function closeModal() {
    setModalState(null);
    setFormValues({});
    setFormErrors({});
  }

  function openCreate(entity: EntityKey) {
    setModalState({ entity, mode: "create" });
    setFormValues(formConfigs[entity].createEmpty());
    setFormErrors({});
  }

  function openEdit(entity: EntityKey, recordId: string) {
    const record = recordsByEntity[entity].find((item) => item.id === recordId);

    if (!record) {
      return;
    }

    setModalState({ entity, mode: "edit", recordId });
    setFormValues(buildFormValues(entity, record));
    setFormErrors({});
  }

  function openDelete(entity: EntityKey, recordId: string) {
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
        return {
          title: article.title,
          slug: article.slug,
          categoryId: article.categoryId,
          updatedAt: article.updatedAt,
          readTime: article.readTime,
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
          previousInternshipAcceptance: company.previousInternshipAcceptance,
          notes: company.notes,
        };
      }
      case "templates": {
        const template = record as ResourceTemplate;
        return {
          title: template.title,
          category: template.category,
          description: template.description,
          type: template.type,
          href: template.href,
          actionLabel: template.actionLabel,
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
          company: experience.company,
          role: experience.role,
          lessonsLearnt: experience.lessonsLearnt,
          challengesFaced: experience.challengesFaced,
          advice: experience.advice,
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

  function buildRecord(entity: EntityKey, recordId?: string) {
    const generatedId = recordId ?? `${entity}-${Date.now()}`;

    switch (entity) {
      case "articles": {
        const categoryId = normalizeString("categoryId");
        const categoryName =
          categories.find((category) => category.id === categoryId)?.name ?? "";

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
          previousInternshipAcceptance: normalizeString(
            "previousInternshipAcceptance",
          ),
          notes: normalizeString("notes"),
        } satisfies Company;
      case "templates":
        return {
          id: generatedId,
          title: normalizeString("title"),
          category: normalizeString("category"),
          description: normalizeString("description"),
          type: normalizeString("type"),
          href: normalizeString("href"),
          actionLabel: normalizeString("actionLabel"),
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
          company: normalizeString("company"),
          role: normalizeString("role"),
          lessonsLearnt: normalizeString("lessonsLearnt"),
          challengesFaced: normalizeString("challengesFaced"),
          advice: normalizeString("advice"),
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

    const record = buildRecord(modalState.entity, modalState.recordId);

    if (modalState.entity === "articles") {
      const typedRecord = record as KnowledgeArticle;
      if (modalState.mode === "create") {
        setArticleRecords((current) => [typedRecord, ...current]);
      } else {
        setArticleRecords((current) =>
          current.map((item) =>
            item.id === modalState.recordId ? typedRecord : item,
          ),
        );
      }
    } else if (modalState.entity === "companies") {
      const typedRecord = record as Company;
      if (modalState.mode === "create") {
        setCompanyRecords((current) => [typedRecord, ...current]);
      } else {
        setCompanyRecords((current) =>
          current.map((item) =>
            item.id === modalState.recordId ? typedRecord : item,
          ),
        );
      }
    } else if (modalState.entity === "templates") {
      const typedRecord = record as ResourceTemplate;
      if (modalState.mode === "create") {
        setTemplateRecords((current) => [typedRecord, ...current]);
      } else {
        setTemplateRecords((current) =>
          current.map((item) =>
            item.id === modalState.recordId ? typedRecord : item,
          ),
        );
      }
    } else if (modalState.entity === "announcements") {
      const typedRecord = record as Announcement;
      if (modalState.mode === "create") {
        setAnnouncementRecords((current) => [typedRecord, ...current]);
      } else {
        setAnnouncementRecords((current) =>
          current.map((item) =>
            item.id === modalState.recordId ? typedRecord : item,
          ),
        );
      }
    } else {
      const typedRecord = record as Experience;
      if (modalState.mode === "create") {
        setExperienceRecords((current) => [typedRecord, ...current]);
      } else {
        setExperienceRecords((current) =>
          current.map((item) =>
            item.id === modalState.recordId ? typedRecord : item,
          ),
        );
      }
    }

    closeModal();
  }

  function handleDelete() {
    if (!modalState || modalState.mode !== "delete" || !modalState.recordId) {
      return;
    }

    if (modalState.entity === "articles") {
      setArticleRecords((current) =>
        current.filter((item) => item.id !== modalState.recordId),
      );
    } else if (modalState.entity === "companies") {
      setCompanyRecords((current) =>
        current.filter((item) => item.id !== modalState.recordId),
      );
    } else if (modalState.entity === "templates") {
      setTemplateRecords((current) =>
        current.filter((item) => item.id !== modalState.recordId),
      );
    } else if (modalState.entity === "announcements") {
      setAnnouncementRecords((current) =>
        current.filter((item) => item.id !== modalState.recordId),
      );
    } else {
      setExperienceRecords((current) =>
        current.filter((item) => item.id !== modalState.recordId),
      );
    }

    closeModal();
  }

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
    <div className="content-shell">
      <PageHeader
        eyebrow="Admin Dashboard"
        title="Training Unit management workspace for institutional internship knowledge."
        description="Monitor platform content, manage core records, and keep articles, company data, templates, announcements, and student experiences up to date from one clean admin dashboard."
      />

      <section className="grid gap-6 xl:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="card-surface border-brand-green/10 p-5 sm:p-6">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand-gold">
            Sidebar Navigation
          </p>
          <nav className="mt-5 space-y-3">
            {managementSections.map((section, index) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className={`block rounded-[1.25rem] px-4 py-3 text-sm font-semibold transition ${
                  index === 0
                    ? "border border-brand-gold/20 bg-brand-mist text-brand-green"
                    : "text-slate-700 hover:bg-brand-mist hover:text-brand-green"
                }`}
              >
                {section.title}
              </a>
            ))}
          </nav>

          <div className="mt-6 rounded-[1.5rem] border border-brand-green/10 bg-brand-surface p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-gold">
              Admin Actions
            </p>
            <div className="mt-4 grid gap-3">
              <button
                type="button"
                onClick={() => openCreate("articles")}
                className="rounded-full bg-brand-green px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-greenDeep"
              >
                Add New Record
              </button>
              <button
                type="button"
                onClick={() => openCreate("announcements")}
                className="rounded-full border border-brand-green/15 bg-brand-mist px-4 py-3 text-sm font-semibold text-brand-green transition hover:border-brand-gold/40"
              >
                Review Updates
              </button>
            </div>
          </div>
        </aside>

        <div className="space-y-6">
          <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-5">
            {summaryCards.map((stat) => (
              <article key={stat.label} className="card-surface panel-tint p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
                  {stat.label}
                </p>
                <p className="mt-3 text-3xl font-semibold text-brand-ink">
                  {stat.value}
                </p>
              </article>
            ))}
          </section>

          {managementSections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="card-surface border-brand-green/10 p-6 sm:p-7"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.22em] text-brand-gold">
                    Management Section
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold text-brand-ink">
                    {section.title}
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                    {section.description}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => openCreate(section.id)}
                    className="rounded-full bg-brand-green px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-greenDeep"
                  >
                    Add
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      section.rows[0] && openEdit(section.id, section.rows[0].id)
                    }
                    className="rounded-full border border-brand-green/15 bg-brand-mist px-4 py-2 text-sm font-semibold text-brand-green transition hover:border-brand-gold/40"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      section.rows[0] &&
                      openDelete(section.id, section.rows[0].id)
                    }
                    className="rounded-full border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div className="mt-6 overflow-hidden rounded-[1.5rem] border border-brand-green/10 bg-white">
                <div className="grid grid-cols-1 border-b border-brand-green/10 bg-brand-green text-sm font-semibold uppercase tracking-[0.18em] text-brand-gold md:grid-cols-[1.4fr_1fr_0.8fr_180px]">
                  {section.headers.map((header) => (
                    <div key={header} className="px-4 py-3">
                      {header}
                    </div>
                  ))}
                  <div className="px-4 py-3">Actions</div>
                </div>

                {section.rows.slice(0, 5).map((row, index) => (
                  <div
                    key={`${section.id}-${row.id}`}
                    className={`grid grid-cols-1 md:grid-cols-[1.4fr_1fr_0.8fr_180px] ${
                      index > 0 ? "border-t border-brand-green/10" : ""
                    }`}
                  >
                    {row.cells.map((cell, cellIndex) => (
                      <div
                        key={`${section.id}-${row.id}-${cellIndex}`}
                        className="px-4 py-4 text-sm text-slate-700"
                      >
                        {cell}
                      </div>
                    ))}
                    <div className="flex items-center gap-2 px-4 py-4">
                      <button
                        type="button"
                        onClick={() => openEdit(section.id, row.id)}
                        className="rounded-full border border-brand-green/15 bg-brand-mist px-3 py-1.5 text-xs font-semibold text-brand-green transition hover:border-brand-gold/40"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => openDelete(section.id, row.id)}
                        className="rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 text-sm text-slate-500">
                Showing {Math.min(section.rows.length, 5)} of {section.rows.length}{" "}
                records in this management section.
              </div>
            </section>
          ))}
        </div>
      </section>

      {modalState ? (
        modalState.mode === "delete" ? (
          <AdminModal
            title={`Delete ${formConfigs[modalState.entity].singular}`}
            description="This action only updates local state for now. Replace the handlers with the matching service-layer mutations when live admin editing is enabled."
            onClose={closeModal}
          >
            <div className="space-y-6">
              <div className="rounded-[1.4rem] border border-red-200 bg-red-50 p-5">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-red-600">
                  Confirm Delete
                </p>
                <p className="mt-3 text-sm leading-7 text-slate-700">
                  You are about to remove this{" "}
                  {formConfigs[modalState.entity].singular}. The current admin
                  UI still uses local state updates so the visual experience
                  stays stable during Supabase integration.
                </p>
                {activeRecord ? (
                  <p className="mt-3 text-sm font-semibold text-brand-ink">
                    Selected record: {getRecordLabel()}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-full border border-brand-green/15 bg-brand-mist px-5 py-3 text-sm font-semibold text-brand-green transition hover:border-brand-gold/40"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="rounded-full border border-red-200 bg-red-50 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-100"
                >
                  Delete Record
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
            <AdminEntityForm
              fields={formConfigs[modalState.entity].fields}
              values={formValues}
              errors={formErrors}
              submitLabel={
                modalState.mode === "create" ? "Create Record" : "Save Changes"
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
