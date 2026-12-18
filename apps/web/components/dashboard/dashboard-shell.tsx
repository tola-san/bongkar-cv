"use client";

import {
  ArrowLeft,
  Check,
  ChevronDown,
  FileDown,
  PanelRightClose,
  PanelRightOpen,
  Sparkles,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { CvFlow } from "@/components/flow/cv-flow";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Dictionary, Locale } from "@/lib/i18n/dictionaries";
import type { Theme } from "@/lib/theme";

import { CvPreview } from "./cv-preview";
import {
  EMPTY_CV,
  SECTION_FIELDS,
  SECTION_KEYS,
  TEXTAREA_FIELDS,
  type CvData,
} from "./cv-data";

const toolbarBtn =
  "inline-flex h-9 items-center gap-2 rounded-md border border-border px-3 text-sm text-foreground transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50";

type AiAction = "summary" | "experience" | "skills" | "tailor";
const AI_TARGET: Record<AiAction, { section: number; field: keyof CvData }> = {
  summary: { section: 1, field: "summary" },
  experience: { section: 2, field: "description" },
  skills: { section: 4, field: "skills" },
  tailor: { section: 1, field: "summary" },
};
type AiState = { action: AiAction; status: "loading" | "ready"; text: string };

export function DashboardShell({
  t,
  locale,
  theme,
}: {
  t: Dictionary;
  locale: Locale;
  theme: Theme;
}) {
  const d = t.dashboard;
  const [cv, setCv] = useState<CvData>(EMPTY_CV);
  const [selected, setSelected] = useState<number | null>(null);
  const [template, setTemplate] = useState(0);
  const [collapsed, setCollapsed] = useState(false);
  const [ai, setAi] = useState<AiState | null>(null);
  const aiTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (aiTimer.current) clearTimeout(aiTimer.current);
    },
    [],
  );

  function runAi(action: AiAction) {
    if (aiTimer.current) clearTimeout(aiTimer.current);
    const target = AI_TARGET[action];
    setSelected(target.section);
    setCollapsed(false);
    setAi({ action, status: "loading", text: "" });
    // Mock result: real AI arrives with the backend.
    aiTimer.current = setTimeout(() => {
      const text =
        action === "summary"
          ? d.ai.summaryText.replace("{role}", cv.jobTitle || d.ai.roleFallback)
          : action === "experience"
            ? d.ai.experienceText
            : action === "skills"
              ? d.ai.skillsText
              : d.ai.tailorText;
      setAi({ action, status: "ready", text });
    }, 900);
  }

  function acceptAi() {
    if (!ai || ai.status !== "ready") return;
    const { field } = AI_TARGET[ai.action];
    setCv((prev) => ({ ...prev, [field]: ai.text }));
    setAi(null);
  }

  const key = selected === null ? null : SECTION_KEYS[selected];
  const fields = key ? SECTION_FIELDS[key] : [];

  return (
    <div className="flex h-screen flex-col">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-border px-3 py-2 md:px-4">
        <div className="flex items-center gap-3">
          <Link href="/" aria-label={t.nav.home}>
            <Logo />
          </Link>
          <Link
            href="/"
            className="hidden items-center gap-1 text-sm text-muted-foreground hover:text-foreground lg:inline-flex"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            {d.back}
          </Link>
        </div>

        <div className="order-3 flex w-full items-center gap-2 md:order-2 md:ml-auto md:w-auto">
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="hidden sm:inline">{d.template}</span>
            <select
              value={template}
              onChange={(e) => setTemplate(Number(e.target.value))}
              className="h-9 min-w-0 max-w-[10.5rem] rounded-md border border-border bg-background px-2 text-sm text-foreground sm:max-w-none"
            >
              {t.home.templates.map((name, i) => (
                <option key={name} value={i}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <DropdownMenu>
            <DropdownMenuTrigger className={toolbarBtn}>
              <Sparkles className="size-4 text-brand" aria-hidden="true" />
              <span className="hidden sm:inline">{d.aiAssist}</span>
              <ChevronDown
                className="size-4 text-muted-foreground"
                aria-hidden="true"
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-52 bg-background">
              {(["summary", "experience", "skills", "tailor"] as const).map(
                (a) => (
                  <DropdownMenuItem
                    key={a}
                    onClick={() => runAi(a)}
                    className="gap-2"
                  >
                    <Sparkles
                      className="size-4 text-brand"
                      aria-hidden="true"
                    />
                    {d.ai[a]}
                  </DropdownMenuItem>
                ),
              )}
            </DropdownMenuContent>
          </DropdownMenu>
          <button type="button" disabled title={d.soon} className={toolbarBtn}>
            <FileDown className="size-4" aria-hidden="true" />
            <span className="hidden sm:inline">{d.exportPdf}</span>
          </button>
        </div>

        <div className="order-2 ml-auto flex items-center gap-2 md:order-3 md:ml-0">
          <LanguageSwitcher
            locale={locale}
            label={t.nav.language}
            className="h-9"
          />
          <ThemeToggle
            theme={theme}
            labels={{ toLight: t.nav.toLight, toDark: t.nav.toDark }}
          />
        </div>
      </header>

      <div className="relative flex min-h-0 flex-1">
        <div className="min-w-0 flex-1">
          <CvFlow
            sections={d.sections}
            theme={theme}
            selectedId={selected === null ? null : String(selected)}
            onSelect={(id) => {
              setSelected(id === null ? null : Number(id));
              if (id !== null) setCollapsed(false);
            }}
          />
        </div>

        <aside
          aria-label={d.preview}
          data-collapsed={collapsed}
          className={`absolute inset-x-0 bottom-0 z-10 max-h-[70%] flex-col overflow-hidden rounded-t-xl border-t border-border bg-background shadow-2xl transition-[width,max-width] duration-300 md:static md:max-h-none md:w-[380px] md:max-w-[380px] md:shrink-0 md:rounded-none md:border-l md:border-t-0 md:shadow-none md:data-[collapsed=true]:w-12 md:data-[collapsed=true]:max-w-12 ${key === null ? "hidden md:flex" : "flex"}`}
        >
          <div
            className={`flex items-center  border-b border-border p-2 justify-between ${collapsed ? "md:justify-center" : ""}`}
          >
            {
              <h2
                className={`px-2 text-sm font-semibold ${collapsed ? "md:hidden" : ""}`}
              >
                {key === null ? d.preview : d.sections[selected!]}
              </h2>
            }
            <div className="flex items-center gap-1">
              {key !== null && (
                <button
                  type="button"
                  aria-label={d.close}
                  onClick={() => setSelected(null)}
                  className={`rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground ${collapsed ? "md:hidden" : ""}`}
                >
                  <X className="size-4" />
                </button>
              )}
              <button
                type="button"
                aria-label={collapsed ? d.expand : d.collapse}
                aria-expanded={!collapsed}
                title={collapsed ? d.expand : d.collapse}
                onClick={() => setCollapsed((c) => !c)}
                className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                {collapsed ? (
                  <PanelRightOpen className="size-4" />
                ) : (
                  <PanelRightClose className="size-4" />
                )}
              </button>
            </div>
          </div>

          {!collapsed && (
            <div className="flex-1 overflow-y-auto p-5">
              {key === null ? (
                <p className="text-sm text-muted-foreground">{d.selectHint}</p>
              ) : (
                <div className="space-y-5">
                  {ai && AI_TARGET[ai.action].section === selected && (
                    <div className="rounded-md border border-brand/50 bg-surface p-4">
                      <div className="flex items-center justify-between gap-2">
                        <p className="flex items-center gap-2 text-sm font-medium">
                          <Sparkles
                            className="size-4 text-brand"
                            aria-hidden="true"
                          />
                          {d.ai.title}
                        </p>
                        <span className="rounded-full bg-elevated px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                          {d.ai.demo}
                        </span>
                      </div>
                      {ai.status === "loading" ? (
                        <p
                          className="mt-3 animate-pulse text-sm text-muted-foreground"
                          role="status"
                        >
                          {d.ai.working}
                        </p>
                      ) : (
                        <>
                          <p className="mt-3 text-sm">{ai.text}</p>
                          <p className="mt-2 text-xs text-muted-foreground">
                            {d.ai.note}
                          </p>
                          <div className="mt-3 flex gap-2">
                            <button
                              type="button"
                              onClick={acceptAi}
                              className="inline-flex h-8 items-center gap-1 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:brightness-95"
                            >
                              <Check className="size-4" aria-hidden="true" />
                              {d.ai.accept}
                            </button>
                            <button
                              type="button"
                              onClick={() => setAi(null)}
                              className="inline-flex h-8 items-center rounded-md border border-border px-3 text-sm hover:bg-accent"
                            >
                              {d.ai.reject}
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                  {fields.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      {d.exportNote}
                    </p>
                  ) : (
                    fields.map((f) => {
                      const id = `field-${f}`;
                      const Control = TEXTAREA_FIELDS.includes(f)
                        ? Textarea
                        : Input;
                      return (
                        <div key={f} className="space-y-1.5">
                          <Label htmlFor={id}>{d.fields[f]}</Label>
                          <Control
                            id={id}
                            value={cv[f]}
                            onChange={(e) =>
                              setCv((prev) => ({
                                ...prev,
                                [f]: e.target.value,
                              }))
                            }
                          />
                        </div>
                      );
                    })
                  )}

                  <div>
                    <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      {d.preview}
                    </h3>
                    <CvPreview cv={cv} template={template} />
                  </div>
                </div>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
