"use client";

import { Check, ChevronLeft, ChevronRight, FileDown, Sparkles, X } from "lucide-react";
import { useEffect } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Dictionary } from "@/lib/i18n/dictionaries";

import type { AiAction } from "./ai-chat";
import {
  SECTION_FIELDS,
  SECTION_KEYS,
  TEXTAREA_FIELDS,
  type CvData,
} from "./cv-data";
import { SECTION_STYLE, sectionProgress } from "./section-style";

const FIELD_AI: Partial<Record<keyof CvData, AiAction>> = {
  summary: "summary",
  description: "experience",
  skills: "skills",
};

/**
 * Floating editor dock: replaces the old right sidebar. Sits at the bottom of the
 * canvas so the board keeps the full width; wide fields lay out in two columns.
 */
export function SectionEditor({
  d,
  cv,
  selected,
  onSelect,
  onChange,
  onAskAi,
  templates,
  template,
  onTemplate,
}: {
  templates: readonly string[];
  template: number;
  onTemplate: (i: number) => void;
  d: Dictionary["dashboard"];
  cv: CvData;
  selected: number | null;
  onSelect: (i: number | null) => void;
  onChange: (field: keyof CvData, value: string) => void;
  onAskAi: (action: AiAction) => void;
}) {
  useEffect(() => {
    if (selected === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onSelect(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, onSelect]);

  if (selected === null) return null;
  const key = SECTION_KEYS[selected];
  const style = SECTION_STYLE[key];
  const fields = SECTION_FIELDS[key];
  const { filled, total } = sectionProgress(key, cv);
  const last = SECTION_KEYS.length - 1;
  const Icon = style?.icon;

  return (
    <section
      aria-label={d.sections[selected]}
      className="animate-in fade-in slide-in-from-bottom-4 duration-200 absolute inset-x-2 bottom-2 z-30 flex max-h-[52%] flex-col overflow-hidden rounded-md border border-border bg-background/95 shadow-2xl backdrop-blur md:inset-x-auto md:bottom-4 md:left-1/2 md:max-h-[60%] md:w-[min(42rem,calc(100%-2rem))] md:-translate-x-1/2"
    >
      {style && (
        <div className="h-0.5 shrink-0 bg-elevated">
          <div
            className={`h-full transition-all duration-500 ${style.bar}`}
            style={{ width: `${total ? (filled / total) * 100 : 0}%` }}
          />
        </div>
      )}

      <header className="flex shrink-0 items-center gap-3 px-4 py-2.5">
        {Icon && (
          <span className={`flex size-8 shrink-0 items-center justify-center rounded-md ${style.tile}`}>
            <Icon className="size-4" aria-hidden="true" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-semibold">{d.sections[selected]}</h2>
          {total > 0 && (
            <p className="text-xs tabular-nums text-muted-foreground">
              {filled}/{total}
            </p>
          )}
        </div>

        {/* Step dots: jump to any section. */}
        <nav aria-label={d.overview} className="hidden items-center gap-1.5 sm:flex">
          {SECTION_KEYS.map((k, i) => (
            <button
              key={k}
              type="button"
              aria-label={d.sections[i]}
              title={d.sections[i]}
              aria-current={i === selected}
              onClick={() => onSelect(i)}
              className={`h-2 rounded-full transition-all ${
                i === selected
                  ? "w-5 bg-brand"
                  : sectionProgress(k, cv).filled > 0
                    ? "w-2 bg-foreground/40 hover:bg-foreground/70"
                    : "w-2 bg-border hover:bg-foreground/40"
              }`}
            />
          ))}
        </nav>

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            aria-label={d.prevSection}
            title={d.prevSection}
            disabled={selected === 0}
            onClick={() => onSelect(selected - 1)}
            className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground disabled:opacity-30 disabled:hover:bg-transparent"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            aria-label={d.nextSection}
            title={d.nextSection}
            disabled={selected === last}
            onClick={() => onSelect(selected + 1)}
            className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground disabled:opacity-30 disabled:hover:bg-transparent"
          >
            <ChevronRight className="size-4" />
          </button>
          <button
            type="button"
            aria-label={d.close}
            title={`${d.close} (Esc)`}
            onClick={() => onSelect(null)}
            className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto border-t border-border px-4 py-4">
        {key === "export" ? (
          <div className="space-y-4">
            <div role="radiogroup" aria-label={d.template} className="space-y-1.5">
              <p className="text-sm font-medium">{d.template}</p>
              <div className="grid gap-2 sm:grid-cols-3">
                {templates.map((name, i) => (
                  <button
                    key={name}
                    type="button"
                    role="radio"
                    aria-checked={i === template}
                    onClick={() => onTemplate(i)}
                    className={`flex items-center justify-between gap-2 rounded-md border px-3 py-2.5 text-left text-sm transition-colors ${
                      i === template
                        ? "border-brand bg-brand/10 text-foreground"
                        : "border-border text-muted-foreground hover:bg-accent hover:text-foreground"
                    }`}
                  >
                    <span className="truncate">{name}</span>
                    {i === template && <Check className="size-4 shrink-0 text-brand" aria-hidden="true" />}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              disabled
              title={d.soon}
              className="inline-flex h-9 items-center gap-2 rounded-md border border-border px-3 text-sm opacity-50"
            >
              <FileDown className="size-4" aria-hidden="true" />
              {d.exportPdf}
            </button>
            <p className="text-xs text-muted-foreground">{d.exportNote}</p>
          </div>
        ) : fields.length === 0 ? (
          <p className="text-sm text-muted-foreground">{d.exportNote}</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map((f) => {
              const id = `field-${f}`;
              const wide = TEXTAREA_FIELDS.includes(f);
              const Control = wide ? Textarea : Input;
              const ai = FIELD_AI[f];
              return (
                <div key={f} className={`space-y-1.5 ${wide ? "sm:col-span-2" : ""}`}>
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor={id}>{d.fields[f]}</Label>
                    {ai && (
                      <button
                        type="button"
                        onClick={() => onAskAi(ai)}
                        className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-0.5 text-xs text-muted-foreground transition-colors hover:border-brand/60 hover:text-foreground"
                      >
                        <Sparkles className="size-3 text-brand" aria-hidden="true" />
                        {d.askAi}
                      </button>
                    )}
                  </div>
                  <Control
                    id={id}
                    value={cv[f]}
                    onChange={(e) => onChange(f, e.target.value)}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
