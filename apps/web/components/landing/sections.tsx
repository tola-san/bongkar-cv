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

export function HowItWorks({ t }: { t: T }) {
  return (
    <section className={cn(wrap, "py-24")}>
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
    </section>
  );
}

export function Features({ t }: { t: T }) {
  return (
    <section id="features" className={cn(wrap, "scroll-mt-20 py-24")}>
      <SectionHeading title={t.featuresTitle} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {t.features.map(([title, body], i) => {
          const Icon = FEATURE_ICONS[i] ?? FileText;
          return (
            <div
              key={title}
              className="rounded-md border border-border bg-surface p-6 transition-colors hover:border-brand/60"
            >
              <span className="flex size-10 items-center justify-center rounded-lg bg-elevated text-brand">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-medium">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{body}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** Miniature A4 sketches. Paper stays white in both themes. */
function MiniCv({ variant }: { variant: 0 | 1 | 2 }) {
  const line = "h-1.5 rounded-md bg-neutral-300";
  return (
    <div className="aspect-[1/1.414] w-full overflow-hidden rounded-md bg-white p-4 shadow-lg ring-1 ring-black/10">
      {variant === 0 && (
        <div className="space-y-2">
          <div className="h-3 w-1/2 rounded-md bg-neutral-800" />
          <div className={cn(line, "w-1/3")} />
          <div className="my-3 h-px bg-neutral-200" />
          {[3, 4, 3, 4, 3].map((_, i) => (
            <div key={i} className={cn(line, i % 2 ? "w-4/5" : "w-full")} />
          ))}
          <div className="my-3 h-px bg-neutral-200" />
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className={cn(line, i % 2 ? "w-3/4" : "w-full")} />
          ))}
        </div>
      )}
      {variant === 1 && (
        <div className="flex h-full gap-3">
          <div className="w-1/3 space-y-2 rounded bg-[#0b0f19] p-2">
            <div className="size-7 rounded-md bg-[#c6f36b]" />
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-1.5 rounded-md bg-neutral-600" />
            ))}
          </div>
          <div className="flex-1 space-y-2">
            <div className="h-3 w-2/3 rounded-md bg-neutral-800" />
            <div className="h-1.5 w-1/3 rounded-md bg-[#84cc16]" />
            {[1, 2, 3, 4, 5, 6, 7].map((i) => (
              <div key={i} className={cn(line, i % 3 ? "w-full" : "w-4/5")} />
            ))}
          </div>
        </div>
      )}
      {variant === 2 && (
        <div className="space-y-2">
          <div className="mx-auto h-3 w-2/5 rounded-md bg-neutral-800" />
          <div className={cn(line, "mx-auto w-1/2")} />
          {[0, 1, 2].map((b) => (
            <div key={b} className="space-y-2 pt-3">
              <div className="h-2 w-1/4 rounded-md bg-neutral-600" />
              <div className={cn(line, "w-full")} />
              <div className={cn(line, "w-5/6")} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function Templates({ t }: { t: T }) {
  return (
    <section id="templates" className={cn(wrap, "scroll-mt-20 py-24")}>
      <SectionHeading title={t.templatesTitle} subtitle={t.templatesSubtitle} />
      <div className="grid gap-8 sm:grid-cols-3">
        {t.templates.map((name, i) => (
          <figure key={name} className="flex flex-col items-center gap-4">
            <div className="w-full max-w-[220px] transition-transform hover:-translate-y-1">
              <MiniCv variant={i as 0 | 1 | 2} />
            </div>
            <figcaption className="text-sm font-medium">{name}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export function AiShowcase({ t }: { t: T }) {
  return (
    <section className={cn(wrap, "py-24")}>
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
          <div className="rounded-lg border border-border bg-background p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {t.aiBefore}
            </p>
            <p className="mt-1 text-sm text-muted-foreground line-through decoration-muted-foreground/40">
              {t.aiBeforeText}
            </p>
          </div>
          <div className="rounded-lg border border-brand/50 bg-background p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-brand">
              {t.aiAfter}
            </p>
            <p className="mt-1 text-sm">{t.aiAfterText}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FinalCta({ t }: { t: T }) {
  return (
    <section className={cn(wrap, "pb-24")}>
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
    </section>
  );
}

export function Footer({ t }: { t: T }) {
  return (
    <footer className="border-t border-border">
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
