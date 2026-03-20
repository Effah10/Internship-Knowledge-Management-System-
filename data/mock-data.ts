export type UserRole = "student" | "admin";

export type Category = {
  id: string;
  name: string;
  description: string;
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
};

export type Company = {
  id: string;
  name: string;
  industry: string;
  location: string;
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
};

export type Experience = {
  id: string;
  studentName: string;
  company: string;
  role: string;
  lessonsLearnt: string;
  challengesFaced: string;
  advice: string;
};

export type Announcement = {
  id: string;
  title: string;
  summary: string;
  publishedAt: string;
  pinned?: boolean;
  important?: boolean;
};

export const categories: Category[] = [
  {
    id: "procedures",
    name: "Internship Procedures",
    description: "Guidance on timelines, approvals, and documentation.",
  },
  {
    id: "cv-cover-letter",
    name: "CV and Cover Letter",
    description: "How to present your profile and write strong applications.",
  },
  {
    id: "report-writing",
    name: "Report Writing",
    description: "How to structure internship reports and logbooks.",
  },
  {
    id: "placement-advice",
    name: "Placement Advice",
    description: "Tips for finding, selecting, and succeeding in placements.",
  },
  {
    id: "faqs",
    name: "FAQs",
    description: "Answers to common internship questions from students.",
  },
  {
    id: "policies",
    name: "Policies",
    description: "Rules, compliance expectations, and official requirements.",
  },
];

export const knowledgeArticles: KnowledgeArticle[] = [
  {
    id: "kb-1",
    slug: "placement-approval-checklist",
    title: "Placement Approval Checklist",
    categoryId: "procedures",
    category: "Internship Procedures",
    summary:
      "A step-by-step checklist for securing departmental approval before you start applying.",
    content:
      "Start with the official internship calendar, confirm your eligibility, and prepare every required document before seeking approval. Your checklist should include a placement request letter, any faculty forms, your CV, and evidence of communication with the company. Review deadlines early, because late submissions can delay your placement. Before final approval, confirm the organisation is relevant to your programme and that your supervisor or department has accepted the placement plan.",
    updatedAt: "2026-03-10",
    readTime: "4 min read",
  },
  {
    id: "kb-2",
    slug: "cv-essentials-for-internship-applications",
    title: "CV Essentials for Internship Applications",
    categoryId: "cv-cover-letter",
    category: "CV and Cover Letter",
    summary:
      "What to include, what to remove, and how to tailor your CV for internship roles.",
    content:
      "A strong internship CV should highlight your programme, technical skills, academic projects, leadership roles, and any practical exposure that supports the role. Keep the layout clean, use bullet points to describe impact, and tailor your summary to the company or industry. Avoid including unrelated information that weakens your focus. Your best CV is short, relevant, and easy to scan in under one minute.",
    updatedAt: "2026-03-12",
    readTime: "5 min read",
  },
  {
    id: "kb-3",
    slug: "writing-a-clear-weekly-internship-report",
    title: "Writing a Clear Weekly Internship Report",
    categoryId: "report-writing",
    category: "Report Writing",
    summary: "A practical structure for weekly reporting and reflection.",
    content:
      "Each weekly report should capture the tasks you performed, the tools or systems you used, the lessons you learnt, the challenges you faced, and how you addressed them. Keep your language factual and specific. Good reports show growth over time, not just a list of tasks. Use headings consistently so your supervisor can quickly assess progress and provide feedback.",
    updatedAt: "2026-03-15",
    readTime: "4 min read",
  },
  {
    id: "kb-4",
    slug: "how-to-write-a-cover-letter-for-placement",
    title: "How to Write a Cover Letter for Placement",
    categoryId: "cv-cover-letter",
    category: "CV and Cover Letter",
    summary:
      "A concise guide to writing a cover letter that sounds professional and relevant.",
    content:
      "Your cover letter should explain why you are applying, why the organisation is relevant to your field, and what value you can bring as an intern. Mention one or two specific skills or projects that support your application. Keep the tone professional, avoid repeating the entire CV, and close with a clear request for consideration. A one-page cover letter is enough for most applications.",
    updatedAt: "2026-03-09",
    readTime: "3 min read",
  },
  {
    id: "kb-5",
    slug: "selecting-the-right-company-for-your-programme",
    title: "Selecting the Right Company for Your Programme",
    categoryId: "placement-advice",
    category: "Placement Advice",
    summary:
      "How to evaluate companies based on relevance, supervision, and learning potential.",
    content:
      "Choose placement organisations that match your academic discipline and offer exposure to the type of work you want to learn. Consider the company’s industry, location, supervision quality, safety culture, and the likelihood of meaningful tasks. A well-matched company makes your internship easier to defend academically and more useful professionally.",
    updatedAt: "2026-03-14",
    readTime: "4 min read",
  },
  {
    id: "kb-6",
    slug: "common-mistakes-in-internship-applications",
    title: "Common Mistakes in Internship Applications",
    categoryId: "faqs",
    category: "FAQs",
    summary:
      "Frequent errors that cause delays, rejections, or weak first impressions.",
    content:
      "Students often send generic applications, ignore deadlines, attach the wrong files, or fail to tailor their documents to the role. Another common mistake is applying to organisations without checking whether the work aligns with their programme. Review every submission carefully, rename documents professionally, and confirm all contact details before sending.",
    updatedAt: "2026-03-18",
    readTime: "3 min read",
  },
  {
    id: "kb-7",
    slug: "daily-logbook-best-practices",
    title: "Daily Logbook Best Practices",
    categoryId: "report-writing",
    category: "Report Writing",
    summary:
      "How to keep a reliable daily record that supports your final report.",
    content:
      "Your logbook should be updated every working day, not reconstructed later from memory. Record what you observed, what you did, the equipment or processes involved, and any skills you developed. Consistent notes make your weekly reports easier to write and strengthen the credibility of your final internship report.",
    updatedAt: "2026-03-13",
    readTime: "4 min read",
  },
  {
    id: "kb-8",
    slug: "what-to-do-when-your-placement-falls-through",
    title: "What to Do When Your Placement Falls Through",
    categoryId: "placement-advice",
    category: "Placement Advice",
    summary:
      "Recovery steps when a company declines late or can no longer host you.",
    content:
      "If a placement falls through, inform the Training Unit immediately and document what happened. Update your shortlist, contact alternative companies, and prepare a revised application package quickly. Keep a record of emails and responses so staff can advise you based on your actual situation. Early communication reduces avoidable delays.",
    updatedAt: "2026-03-11",
    readTime: "3 min read",
  },
  {
    id: "kb-9",
    slug: "attendance-and-conduct-expectations",
    title: "Attendance and Conduct Expectations",
    categoryId: "policies",
    category: "Policies",
    summary:
      "The baseline conduct, punctuality, and communication standards expected during internship.",
    content:
      "Interns are expected to report on time, follow company instructions, respect confidentiality, and communicate professionally with supervisors. Repeated lateness, poor conduct, or failure to follow reporting lines can affect both your placement evaluation and your school record. Treat the internship as a professional responsibility, not an informal attachment.",
    updatedAt: "2026-03-08",
    readTime: "4 min read",
  },
  {
    id: "kb-10",
    slug: "final-report-structure-and-sections",
    title: "Final Report Structure and Sections",
    categoryId: "report-writing",
    category: "Report Writing",
    summary:
      "The main sections your final report should include and what each section should achieve.",
    content:
      "A complete final report should cover your introduction, company profile, duties performed, technical observations, lessons learnt, challenges, recommendations, and conclusion. Use clear headings and make sure each section contributes evidence of your experience and learning. Supporting diagrams, tables, or photos should be relevant and properly labelled.",
    updatedAt: "2026-03-17",
    readTime: "5 min read",
  },
  {
    id: "kb-11",
    slug: "requesting-placement-letters-from-the-school",
    title: "Requesting Placement Letters from the School",
    categoryId: "procedures",
    category: "Internship Procedures",
    summary:
      "When to request official letters, what information to provide, and how to avoid delays.",
    content:
      "Placement letters are usually issued after students provide the necessary personal and company information in the required format. Submit your request early, verify spellings and addresses, and make sure the receiving company details are correct. Errors in the request often force reissuance and waste valuable application time.",
    updatedAt: "2026-03-16",
    readTime: "3 min read",
  },
  {
    id: "kb-12",
    slug: "should-you-apply-to-multiple-companies",
    title: "Should You Apply to Multiple Companies?",
    categoryId: "faqs",
    category: "FAQs",
    summary:
      "A practical answer to one of the most common internship placement questions.",
    content:
      "Yes, in most cases you should apply to multiple relevant organisations, especially if placement spaces are limited. However, keep track of every application and act professionally when one company confirms your placement. Do not overcommit or leave organisations waiting without a response once you have made a decision.",
    updatedAt: "2026-03-19",
    readTime: "3 min read",
  },
  {
    id: "kb-13",
    slug: "confidentiality-and-use-of-company-information",
    title: "Confidentiality and Use of Company Information",
    categoryId: "policies",
    category: "Policies",
    summary:
      "What you can record in reports and what should remain confidential.",
    content:
      "Not every detail from your internship can be reproduced in your academic report. Respect company confidentiality, ask before sharing sensitive information, and avoid including restricted figures, internal documents, or proprietary processes without permission. When in doubt, describe the work at a higher level and confirm what is acceptable with your supervisor.",
    updatedAt: "2026-03-07",
    readTime: "4 min read",
  },
  {
    id: "kb-14",
    slug: "preparing-for-your-first-day-on-site",
    title: "Preparing for Your First Day On Site",
    categoryId: "placement-advice",
    category: "Placement Advice",
    summary:
      "What to bring, how to present yourself, and how to settle in quickly.",
    content:
      "Before your first day, confirm the reporting time, dress expectations, required documents, and the contact person you should meet. Arrive early, carry essential documents, and be ready to introduce yourself clearly. First impressions matter because they shape how supervisors assess your seriousness and readiness to learn.",
    updatedAt: "2026-03-20",
    readTime: "3 min read",
  },
  {
    id: "kb-15",
    slug: "who-to-contact-when-you-need-help-during-internship",
    title: "Who to Contact When You Need Help During Internship",
    categoryId: "faqs",
    category: "FAQs",
    summary:
      "A simple guide to the right escalation path for student support issues.",
    content:
      "If you face challenges during internship, first speak with your workplace supervisor where appropriate. For academic, documentation, or placement concerns, contact the Training Unit with clear details and any evidence that helps explain the issue. Escalate early when the issue affects safety, supervision, attendance, or report requirements.",
    updatedAt: "2026-03-20",
    readTime: "3 min read",
  },
];

export const companies: Company[] = [
  {
    id: "co-1",
    name: "AngloGold Ashanti",
    industry: "Mining",
    location: "Obuasi",
    previousInternshipAcceptance: "Yes, regularly",
    notes:
      "Suitable for students interested in mine operations, safety, and field exposure. Apply early because placements are competitive.",
  },
  {
    id: "co-2",
    name: "Ghana Grid Company",
    industry: "Energy",
    location: "Accra",
    previousInternshipAcceptance: "Yes, regularly",
    notes:
      "Offers exposure to power systems and infrastructure operations. Strong option for electrical and power students.",
  },
  {
    id: "co-3",
    name: "Kumasi Compost and Recycling Plant",
    industry: "Environmental Engineering",
    location: "Kumasi",
    previousInternshipAcceptance: "Yes, occasionally",
    notes:
      "Relevant for environmental and process engineering students. Best for students interested in waste management systems.",
  },
  {
    id: "co-4",
    name: "Newmont Ghana",
    industry: "Mining",
    location: "Ahafo",
    previousInternshipAcceptance: "Yes, regularly",
    notes:
      "Strong mining and safety processes. Keep your CV technical and highlight field readiness.",
  },
  {
    id: "co-5",
    name: "Volta River Authority",
    industry: "Energy",
    location: "Akosombo",
    previousInternshipAcceptance: "Yes, regularly",
    notes:
      "Good for electrical, mechanical, and power systems students. Formal application documents are usually expected.",
  },
  {
    id: "co-6",
    name: "Tema Oil Refinery",
    industry: "Oil and Gas",
    location: "Tema",
    previousInternshipAcceptance: "Yes, occasionally",
    notes:
      "Relevant for chemical, mechanical, and process engineering students. Safety awareness matters during application and placement.",
  },
  {
    id: "co-7",
    name: "Ghana Water Limited",
    industry: "Water and Utilities",
    location: "Kumasi",
    previousInternshipAcceptance: "Yes, regularly",
    notes:
      "Useful for civil, environmental, and water-related engineering students. Ask about field and treatment plant rotations.",
  },
  {
    id: "co-8",
    name: "Ghana Highway Authority",
    industry: "Civil Engineering",
    location: "Accra",
    previousInternshipAcceptance: "Yes, occasionally",
    notes:
      "Suitable for civil engineering students interested in roads, transport infrastructure, and site supervision.",
  },
  {
    id: "co-9",
    name: "Tullow Ghana",
    industry: "Oil and Gas",
    location: "Accra",
    previousInternshipAcceptance: "Limited intake",
    notes:
      "Competitive option for petroleum and allied engineering students. Tailored applications improve your chances.",
  },
  {
    id: "co-10",
    name: "Nestle Ghana",
    industry: "Manufacturing",
    location: "Tema",
    previousInternshipAcceptance: "Yes, regularly",
    notes:
      "Good for industrial, mechanical, electrical, and quality-focused roles. Process improvement experience is valuable.",
  },
  {
    id: "co-11",
    name: "Cocoa Processing Company",
    industry: "Manufacturing",
    location: "Tema",
    previousInternshipAcceptance: "Yes, occasionally",
    notes:
      "Relevant for food process, mechanical, and production-oriented internships. Emphasise reliability and interest in operations.",
  },
  {
    id: "co-12",
    name: "GeoDrill Ghana",
    industry: "Mining Services",
    location: "Kumasi",
    previousInternshipAcceptance: "Yes, regularly",
    notes:
      "Strong fit for mining and drilling-related students. Practical site discipline and safety awareness are important.",
  },
  {
    id: "co-13",
    name: "Ecobank Ghana",
    industry: "Banking and Technology",
    location: "Accra",
    previousInternshipAcceptance: "Limited intake",
    notes:
      "Useful for IT, systems, analytics, and business process internships. Focus on digital skills and professionalism.",
  },
];

export const templates: ResourceTemplate[] = [
  {
    id: "tpl-1",
    title: "Internship CV Template",
    category: "CV Template",
    description:
      "A structured editable CV format tailored for technical and non-technical internship applications.",
    type: "DOCX",
    href: "/resources/internship-cv-template.docx",
    actionLabel: "Download",
  },
  {
    id: "tpl-2",
    title: "Cover Letter Template",
    category: "Cover Letter Template",
    description:
      "A ready-to-edit cover letter structure students can adapt for company internship applications.",
    type: "DOCX",
    href: "/resources/cover-letter-template.docx",
    actionLabel: "Download",
  },
  {
    id: "tpl-3",
    title: "Internship Report Guide",
    category: "Internship Report Guide",
    description:
      "A practical guide explaining how to structure your internship report from introduction to recommendations.",
    type: "PDF Guide",
    href: "/resources/internship-report-guide.pdf",
    actionLabel: "View",
  },
  {
    id: "tpl-4",
    title: "Request Letter Sample",
    category: "Request Letter Sample",
    description:
      "A sample request letter for students seeking placement approval or requesting internship consideration.",
    type: "DOCX",
    href: "/resources/request-letter-sample.docx",
    actionLabel: "Download",
  },
  {
    id: "tpl-5",
    title: "Logbook Guide",
    category: "Logbook Guide",
    description:
      "A simple reference showing what to capture daily in your internship logbook and how to keep entries clear.",
    type: "PDF Guide",
    href: "/resources/logbook-guide.pdf",
    actionLabel: "View",
  },
  {
    id: "tpl-6",
    title: "Weekly Report Template",
    category: "Internship Report Guide",
    description:
      "A reusable weekly report format with clear headings for duties, lessons learnt, and challenges.",
    type: "DOCX",
    href: "/resources/weekly-report-template.docx",
    actionLabel: "Download",
  },
  {
    id: "tpl-7",
    title: "Placement Acceptance Tracker",
    category: "Request Letter Sample",
    description:
      "A simple spreadsheet for tracking the companies you contacted, responses received, and next actions.",
    type: "XLSX",
    href: "/resources/placement-acceptance-tracker.xlsx",
    actionLabel: "Download",
  },
];

export const experiences: Experience[] = [
  {
    id: "exp-1",
    studentName: "Akosua Mensah",
    company: "Volta River Authority",
    role: "Electrical Engineering Intern",
    lessonsLearnt:
      "Technical documentation, safety compliance, and asking for clarification early were critical to performing well.",
    challengesFaced:
      "Adapting quickly to formal reporting procedures and understanding technical terms used during maintenance reviews.",
    advice:
      "Ask questions early and keep a daily log of tasks and observations.",
  },
  {
    id: "exp-2",
    studentName: "Daniel Owusu",
    company: "Newmont Ghana",
    role: "Mining Intern",
    lessonsLearnt:
      "Operational discipline, PPE compliance, and attention to safety briefings matter just as much as technical competence.",
    challengesFaced:
      "Working in a highly regulated environment where every activity followed strict procedures and approval steps.",
    advice:
      "Learn the reporting chain quickly and be proactive during site briefings.",
  },
  {
    id: "exp-3",
    studentName: "Priscilla Agyemang",
    company: "Nestle Ghana",
    role: "Production and Quality Intern",
    lessonsLearnt:
      "Process consistency, hygiene standards, and documentation accuracy were central to daily operations.",
    challengesFaced:
      "Keeping up with fast-paced production routines while learning quality checks and shift expectations.",
    advice:
      "Pay attention to standard operating procedures and do not treat documentation as a minor task.",
  },
  {
    id: "exp-4",
    studentName: "Isaac Frimpong",
    company: "Ghana Highway Authority",
    role: "Civil Engineering Intern",
    lessonsLearnt:
      "Site supervision requires both technical observation and clear communication with contractors and supervisors.",
    challengesFaced:
      "Balancing field movement, weather conditions, and the need to capture accurate site notes every day.",
    advice:
      "Carry a notebook everywhere and record measurements, observations, and instructions immediately.",
  },
  {
    id: "exp-5",
    studentName: "Mabel Ofori",
    company: "Ghana Water Limited",
    role: "Water Treatment Intern",
    lessonsLearnt:
      "Understanding systems is easier when you connect classroom theory to actual treatment processes and plant operations.",
    challengesFaced:
      "Following the full treatment workflow at first and keeping track of the technical purpose of each stage.",
    advice:
      "Ask supervisors to explain the full process from start to finish before focusing on individual tasks.",
  },
  {
    id: "exp-6",
    studentName: "Kelvin Asare",
    company: "GeoDrill Ghana",
    role: "Drilling Operations Intern",
    lessonsLearnt:
      "Field discipline, teamwork, and safety awareness are essential in drilling environments where timing and coordination matter.",
    challengesFaced:
      "Adjusting to outdoor operational demands and understanding specialised drilling equipment quickly.",
    advice:
      "Prepare mentally for field conditions and learn the names and uses of tools early.",
  },
];

export const announcements: Announcement[] = [
  {
    id: "ann-1",
    title: "Deadline for Submission of Internship Placement Letters",
    summary:
      "All students are required to submit their placement letters to the Training Unit before departmental review begins.",
    publishedAt: "2026-03-20",
    pinned: true,
    important: true,
  },
  {
    id: "ann-2",
    title: "Internship Report Writing Orientation",
    summary:
      "A short orientation session will be held for students who need guidance on structuring weekly and final internship reports.",
    publishedAt: "2026-03-18",
    important: true,
  },
  {
    id: "ann-3",
    title: "Reminder to Start Company Applications Early",
    summary:
      "Students are advised to begin contacting companies early to avoid placement delays and limited intake issues.",
    publishedAt: "2026-03-17",
  },
  {
    id: "ann-4",
    title: "Attachment Letters Ready for Collection",
    summary:
      "Students who requested official attachment letters can now collect them from the Training Unit during working hours.",
    publishedAt: "2026-03-16",
    pinned: true,
  },
  {
    id: "ann-5",
    title: "Updated Template for Weekly Internship Reports",
    summary:
      "A revised weekly report template has been added to the resource section for student use during placement.",
    publishedAt: "2026-03-15",
  },
  {
    id: "ann-6",
    title: "Students Must Keep Daily Logbooks",
    summary:
      "All students are reminded to maintain a daily internship logbook as part of their reporting and assessment requirements.",
    publishedAt: "2026-03-14",
    important: true,
  },
  {
    id: "ann-7",
    title: "Final-Year Students to Confirm Placement Details",
    summary:
      "Students in their final year should verify company names, locations, and supervisors before internship commencement.",
    publishedAt: "2026-03-13",
  },
  {
    id: "ann-8",
    title: "Notice on Professional Conduct During Internship",
    summary:
      "The Training Unit reminds students to observe punctuality, safety rules, and confidentiality expectations throughout their internship.",
    publishedAt: "2026-03-12",
    important: true,
  },
];

export const dashboardStats = [
  { label: "Knowledge Articles", value: knowledgeArticles.length.toString() },
  { label: "Partner Companies", value: companies.length.toString() },
  { label: "Templates", value: templates.length.toString() },
  { label: "Announcements", value: announcements.length.toString() },
];
