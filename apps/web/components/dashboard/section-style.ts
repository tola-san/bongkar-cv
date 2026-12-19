import {
  Briefcase,
  FolderGit2,
  GraduationCap,
  Sparkles,
  UserRound,
  Wrench,
  type LucideIcon,
} from "lucide-react";

import { SECTION_FIELDS, type CvData, type SectionKey } from "./cv-data";

export const SECTION_STYLE: Record<
  string,
  { icon: LucideIcon; tile: string; bar: string }
> = {
  personal: { icon: UserRound, tile: "bg-violet-500/15 text-violet-500", bar: "bg-violet-500" },
  summary: { icon: Sparkles, tile: "bg-sky-500/15 text-sky-500", bar: "bg-sky-500" },
  experience: { icon: Briefcase, tile: "bg-amber-500/15 text-amber-500", bar: "bg-amber-500" },
  education: { icon: GraduationCap, tile: "bg-emerald-500/15 text-emerald-500", bar: "bg-emerald-500" },
  skills: { icon: Wrench, tile: "bg-rose-500/15 text-rose-500", bar: "bg-rose-500" },
  projects: { icon: FolderGit2, tile: "bg-orange-500/15 text-orange-500", bar: "bg-orange-500" },
};

export function sectionProgress(key: SectionKey, cv: CvData) {
  const fields = SECTION_FIELDS[key];
  const filled = fields.filter((f) => cv[f].trim() !== "").length;
  return { filled, total: fields.length };
}
