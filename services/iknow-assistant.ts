export type IKnowReply = {
  text: string;
  links?: Array<{ label: string; href: string }>;
};

export const IKNOW_SUGGESTED_PROMPTS = [
  "How do I write my internship report?",
  "Where can I find a CV template?",
  "Which companies can I apply to?",
  "How do I submit my experience?",
] as const;

function includesAny(input: string, words: string[]) {
  return words.some((word) => input.includes(word));
}

function steps(lines: string[]) {
  return lines.map((line, i) => `${i + 1}. ${line}`).join(" ");
}

export function generateIKnowReply(rawQuestion: string): IKnowReply {
  const question = rawQuestion.trim().toLowerCase();

  if (!question) {
    return {
      text: "Ask me anything about internship guidance, templates, announcements, companies, or student experiences.",
    };
  }

  if (
    includesAny(question, [
      "report",
      "internship report",
      "write report",
      "weekly report",
      "final report",
    ])
  ) {
    return {
      text: `For internship reports, follow these steps: ${steps([
        "Open Templates and download a report format that matches your level",
        "Use Knowledge Hub articles to structure your introduction, tasks, and reflection",
        "Review announcements for any department specific reporting deadlines",
      ])}`,
      links: [
        { label: "Open Templates", href: "/templates" },
        { label: "Open Knowledge Hub", href: "/knowledge-base" },
        { label: "Open Announcements", href: "/announcements" },
      ],
    };
  }

  if (
    includesAny(question, [
      "cv",
      "resume",
      "template",
      "cover letter",
      "application letter",
    ])
  ) {
    return {
      text: `To download a CV or document template: ${steps([
        "Go to the Templates page",
        "Choose the template card you need",
        "Click Download or View depending on file type",
      ])}`,
      links: [
        { label: "Open Templates", href: "/templates" },
        { label: "Open Knowledge Hub", href: "/knowledge-base" },
      ],
    };
  }

  if (includesAny(question, ["company", "companies", "apply", "placement", "organization"])) {
    return {
      text: `To find where to apply: ${steps([
        "Open the Companies page",
        "Check industry and location details",
        "Shortlist options, then use templates for your application documents",
      ])}`,
      links: [
        { label: "Open Companies", href: "/companies" },
        { label: "Open Templates", href: "/templates" },
      ],
    };
  }

  if (
    includesAny(question, [
      "deadline",
      "deadlines",
      "announcement",
      "notice",
      "date",
      "important update",
    ])
  ) {
    return {
      text: `For deadlines and official notices: ${steps([
        "Open Announcements and read pinned or recent posts first",
        "Check dates and required actions in each notice",
        "Return often because updates can change during the semester",
      ])}`,
      links: [{ label: "Open Announcements", href: "/announcements" }],
    };
  }

  if (
    includesAny(question, [
      "experience",
      "submit experience",
      "share experience",
      "student experience",
      "my story",
    ])
  ) {
    return {
      text: `To share your internship experience: ${steps([
        "Open Submit Experience in the student portal",
        "Fill in company, role, lessons, challenges, and advice clearly",
        "Submit for review, then track published stories on Experiences",
      ])}`,
      links: [
        { label: "Open Experiences", href: "/experiences" },
        { label: "Submit Experience", href: "/student/submit-experience" },
      ],
    };
  }

  if (
    includesAny(question, [
      "upload resource",
      "share resource",
      "submit resource",
      "resource submission",
      "add material",
    ])
  ) {
    return {
      text: `To share a useful file with the Training Unit: ${steps([
        "Open Upload Resource in the student portal",
        "Provide title, description, and file",
        "Submit and wait for admin approval before it appears publicly",
      ])}`,
      links: [
        { label: "Upload Resource", href: "/student/upload-resource" },
        { label: "Open Templates", href: "/templates" },
      ],
    };
  }

  if (
    includesAny(question, [
      "how to use",
      "what can i do",
      "help",
      "start",
      "guide me",
      "dashboard",
    ])
  ) {
    return {
      text: `Quick student guide: ${steps([
        "Use Knowledge Hub for guidance and procedures",
        "Use Templates for CVs, reports, and letters",
        "Use Companies and Announcements to plan applications and deadlines",
      ])}`,
      links: [
        { label: "Knowledge Hub", href: "/knowledge-base" },
        { label: "Templates", href: "/templates" },
        { label: "Companies", href: "/companies" },
      ],
    };
  }

  return {
    text: "I can help with reports, templates, company search, deadlines, experience sharing, and resource upload. Try one of the suggested prompts below.",
    links: [
      { label: "Knowledge Hub", href: "/knowledge-base" },
      { label: "Templates", href: "/templates" },
      { label: "Announcements", href: "/announcements" },
    ],
  };
}
