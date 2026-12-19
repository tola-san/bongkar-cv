import {
  FileDown,
  FileText,
  Globe,
  Lock,
  Sparkles,
  Target,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { buttonVariants } from "@/components/ui/button";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";

type T = Dictionary["home"];

const FEATURE_ICONS: LucideIcon[] = [
  FileText,
  Sparkles,
  Globe,
  FileDown,
  Target,
  Lock,
];

function SectionHeading({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mx-auto mb-12 max-w-2xl text-center">
      <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
        {title}
      </h2>
      {subtitle && <p className="mt-4 text-muted-foreground">{subtitle}</p>}
    </div>
  );
}

const wrap = "mx-auto w-full max-w-5xl px-6";

/** Full-width band. `tint` bands alternate with plain ones for a clean zebra rhythm. */
function Band({
  id,
  tint,
  className,
  children,
}: {
  id?: string;
  tint?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={cn(
        "scroll-mt-16 border-b border-border",
        tint && "bg-surface/80",
        className,
      )}
    >
      <div className={cn(wrap, "py-24")}>{children}</div>
    </section>
  );
}

export function HowItWorks({ t }: { t: T }) {
  return (
    <Band tint>
      <SectionHeading title={t.howTitle} />
      <ol className="grid gap-4 md:grid-cols-3">
        {t.how.map(([title, body], i) => (
          <li
            key={title}
            className="rounded-md border border-border bg-surface p-6"
          >
            <span className="flex size-9 items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground">
              {i + 1}
            </span>
            <h3 className="mt-4 font-medium">{title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{body}</p>
          </li>
        ))}
      </ol>
    </Band>
  );
}

export function Features({ t }: { t: T }) {
  return (
    <Band id="features">
      <SectionHeading title={t.featuresTitle} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {t.features.map(([title, body], i) => {
          const Icon = FEATURE_ICONS[i] ?? FileText;
          return (
            <div
              key={title}
              className="rounded-md border border-border bg-surface p-6 transition-colors hover:border-brand/60"
            >
              <span className="flex size-10 items-center justify-center rounded-md bg-elevated text-brand">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-medium">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{body}</p>
            </div>
          );
        })}
      </div>
    </Band>
  );
}

/** Miniature A4 previews with realistic sample data. Paper stays white in both themes. */
const SAMPLE = {
  name: "San Tola",
  role: "Senior Product Designer",
  contact: "amara@example.com · +1 555 0142 · Lisbon, PT",
  summary:
    "Product designer with 7+ years shipping B2B SaaS. Led the redesign that lifted trial-to-paid conversion by 28%.",
  jobs: [
    {
      title: "Senior Product Designer",
      org: "Northwind Labs",
      dates: "2021 – Present",
      bullets: [
        "Led redesign of onboarding, raising activation by 34%",
        "Built a design system used by 40+ engineers",
      ],
    },
    {
      title: "Product Designer",
      org: "Brightside",
      dates: "2018 – 2021",
      bullets: [
        "Shipped a mobile checkout used by 1.2M customers",
        "Cut support tickets 22% through UX fixes",
      ],
    },
    {
      title: "UX Designer",
      org: "Fieldwork Studio",
      dates: "2016 – 2018",
      bullets: [
        "Ran 30+ usability studies for fintech and retail clients",
        "Introduced weekly design critiques across 3 squads",
      ],
    },
  ],
  skills: ["Figma", "User research", "Prototyping", "Design systems", "SQL"],
  education: "BA Interaction Design, University of Porto · 2018",
};

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="mt-0.5 space-y-px">
      {items.map((b) => (
        <li key={b} className="flex gap-1">
          <span aria-hidden="true">•</span>
          <span>{b}</span>
        </li>
      ))}
    </ul>
  );
}

function MiniCv({ variant }: { variant: 0 | 1 | 2 }) {
  const d = SAMPLE;
  const base =
    "aspect-[1/1.414] w-full overflow-hidden rounded-md bg-white text-[7px] leading-[1.4] text-neutral-700 shadow-lg ring-1 ring-black/10";
  if (variant === 1) {
    return (
      <div className={cn(base, "flex")}>
        <div className="w-[34%] space-y-2 bg-[#0b0f19] p-2.5 text-[6px] text-neutral-300">
          <div className="flex size-9 items-center justify-center rounded-md bg-[#c6f36b] text-[11px] font-bold text-[#0b0f19]">
            AO
          </div>
          <p className="font-semibold uppercase tracking-wide text-[#c6f36b]">
            Contact
          </p>
          <div className="break-all">
            {d.contact.split(" · ").map((c) => (
              <p key={c}>{c}</p>
            ))}
          </div>
          <p className="font-semibold uppercase tracking-wide text-[#c6f36b]">
            Skills
          </p>
          <ul className="space-y-px">
            {d.skills.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <p className="font-semibold uppercase tracking-wide text-[#c6f36b]">
            Education
          </p>
          <p>{d.education}</p>
        </div>
        <div className="flex-1 space-y-2 p-3">
          <div>
            <p className="text-[11px] font-bold text-neutral-900">{d.name}</p>
            <p className="font-medium text-[#5fa800]">{d.role}</p>
          </div>
          <p>{d.summary}</p>
          {d.jobs.map((j) => (
            <div key={j.org}>
              <p className="font-semibold text-neutral-900">{j.title}</p>
              <p className="text-neutral-500">
                {j.org} · {j.dates}
              </p>
              <Bullets items={j.bullets} />
            </div>
          ))}
        </div>
      </div>
    );
  }
  const centered = variant === 2;
  const h = "font-bold uppercase tracking-wide text-neutral-900";
  return (
    <div className={cn(base, "p-4")}>
      <div className={cn(centered && "text-center")}>
        <p className="text-[12px] font-bold text-neutral-900">{d.name}</p>
        <p className="font-medium text-neutral-600">{d.role}</p>
        <p className="text-neutral-500">{d.contact}</p>
      </div>
      <div className="my-2 h-px bg-neutral-300" />
      <p className={h}>Summary</p>
      <p className="mt-0.5">{d.summary}</p>
      <p className={cn(h, "mt-2")}>Experience</p>
      {d.jobs.map((j) => (
        <div key={j.org} className="mt-1">
          <div className="flex justify-between font-semibold text-neutral-900">
            <span>
              {j.title}, {j.org}
            </span>
            <span className="font-normal text-neutral-500">{j.dates}</span>
          </div>
          <Bullets items={j.bullets} />
        </div>
      ))}
      <p className={cn(h, "mt-2")}>Skills</p>
      <p className="mt-0.5">{d.skills.join(" · ")}</p>
      <p className={cn(h, "mt-2")}>Education</p>
      <p className="mt-0.5">{d.education}</p>
    </div>
  );
}

export function Templates({ t }: { t: T }) {
  return (
    <Band id="templates" tint>
      <SectionHeading title={t.templatesTitle} subtitle={t.templatesSubtitle} />
      <div className="grid gap-8 sm:grid-cols-3">
        {t.templates.map((name, i) => (
          <figure key={name} className="flex flex-col items-center gap-4">
            <div className="w-full max-w-[280px] transition-transform hover:-translate-y-1">
              <MiniCv variant={i as 0 | 1 | 2} />
            </div>
            <figcaption className="text-sm font-medium">{name}</figcaption>
          </figure>
        ))}
      </div>
    </Band>
  );
}

export function AiShowcase({ t }: { t: T }) {
  return (
    <Band>
      <div className="grid items-center gap-10 rounded-md border border-border bg-surface p-8 md:grid-cols-2 md:p-12">
        <div>
          <span className="inline-flex items-center gap-2 rounded-md bg-elevated px-3 py-1 text-xs font-medium text-brand">
            <Sparkles className="size-3.5" aria-hidden="true" /> AI
          </span>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight">
            {t.aiTitle}
          </h2>
          <p className="mt-4 text-muted-foreground">{t.aiBody}</p>
        </div>
        <div className="space-y-3">
          <div className="rounded-md border border-border bg-background p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {t.aiBefore}
            </p>
            <p className="mt-1 text-sm text-muted-foreground line-through decoration-muted-foreground/40">
              {t.aiBeforeText}
            </p>
          </div>
          <div className="rounded-md border border-brand/50 bg-background p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-brand">
              {t.aiAfter}
            </p>
            <p className="mt-1 text-sm">{t.aiAfterText}</p>
          </div>
        </div>
      </div>
    </Band>
  );
}

export function FinalCta({ t }: { t: T }) {
  return (
    <Band tint>
      <div className="rounded-md bg-primary px-8 py-14 text-center text-primary-foreground">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          {t.ctaTitle}
        </h2>
        <p className="mt-3 opacity-80">{t.ctaBody}</p>
        <Link
          href="/dashboard"
          className={cn(
            buttonVariants({ size: "lg" }),
            "mt-8 bg-[#0b0f19] px-6 text-[#f9fafb] hover:bg-[#1c2535]",
          )}
        >
          {t.cta}
        </Link>
      </div>
    </Band>
  );
}

export function Footer({ t }: { t: T }) {
  return (
    <footer>
      <div
        className={cn(
          wrap,
          "flex flex-col items-center justify-between gap-2 py-8 text-sm text-muted-foreground sm:flex-row",
        )}
      >
        <p>
          <span className="font-medium text-foreground">Bongkar CV</span> ·{" "}
          {t.footerTagline}
        </p>
        <p>{/* © {new Date().getFullYear()} · {t.footerRights} */}</p>
      </div>
    </footer>
  );
}
