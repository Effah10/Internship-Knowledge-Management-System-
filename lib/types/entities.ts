export type UserRole = "student" | "admin";

export type Profile = {
  id: string;
  fullName: string | null;
  email?: string | null;
  number: string | null;
  className: string | null;
  yearGroup: string | null;
  role: UserRole;
  createdAt?: string;
  updatedAt?: string;
};

export type Category = {
  id: string;
  name: string;
  description: string;
  createdAt?: string;
};

export type KnowledgeArticle = {
  id: string;
  slug: string;
  title: string;
  categoryId: string;
  category: string;
  summary: string;
  content: string;
  updatedAt: string;
  readTime: string;
  /** ISO date string from DB when available (admin / lists). */
  createdAt?: string;
  published?: boolean;
};

export type Company = {
  id: string;
  name: string;
  industry: string;
  location: string;
  contactInfo?: string;
  previousInternshipAcceptance: string;
  notes: string;
};

export type ResourceTemplate = {
  id: string;
  title: string;
  category: string;
  description: string;
  type: string;
  href: string;
  actionLabel: string;
  storagePath?: string | null;
};

export type Experience = {
  id: string;
  studentName: string;
  company: string;
  role: string;
  lessonsLearnt: string;
  challengesFaced: string;
  advice: string;
  status?: string;
};

export type Announcement = {
  id: string;
  title: string;
  summary: string;
  publishedAt: string;
  pinned?: boolean;
  important?: boolean;
};
