export type CvData = {
  name: string;
  jobTitle: string;
  email: string;
  phone: string;
  summary: string;
  role: string;
  company: string;
  description: string;
  school: string;
  degree: string;
  skills: string;
  project: string;
};

export const EMPTY_CV: CvData = {
  name: "",
  jobTitle: "",
  email: "",
  phone: "",
  summary: "",
  role: "",
  company: "",
  description: "",
  school: "",
  degree: "",
  skills: "",
  project: "",
};

/** Node order on the canvas; index matches the translated section labels. */
export const SECTION_KEYS = [
  "personal",
  "summary",
  "experience",
  "education",
  "skills",
  "projects",
  "export",
] as const;
export type SectionKey = (typeof SECTION_KEYS)[number];

export const SECTION_FIELDS: Record<SectionKey, (keyof CvData)[]> = {
  personal: ["name", "jobTitle", "email", "phone"],
  summary: ["summary"],
  experience: ["role", "company", "description"],
  education: ["school", "degree"],
  skills: ["skills"],
  projects: ["project"],
  export: [],
};

export const TEXTAREA_FIELDS: (keyof CvData)[] = ["summary", "description", "skills"];
