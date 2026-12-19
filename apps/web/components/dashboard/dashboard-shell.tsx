"use client";

import {
  ArrowLeft,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { CvFlow } from "@/components/flow/cv-flow";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import type { Dictionary, Locale } from "@/lib/i18n/dictionaries";
import type { Theme } from "@/lib/theme";

import { AiChat, type AiAction, type AiTarget } from "./ai-chat";
import { MobileAiBar } from "./mobile-ai-bar";
import { SectionEditor } from "./section-editor";
import {
  EMPTY_CV,
  type CvData,
} from "./cv-data";

const toolbarBtn =
  "inline-flex h-9 items-center gap-2 rounded-md border border-border px-3 text-sm text-foreground transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50";

const AI_TARGET: Record<AiAction, { section: number; field: keyof CvData }> = {
  summary: { section: 1, field: "summary" },
  experience: { section: 2, field: "description" },
  skills: { section: 4, field: "skills" },
  tailor: { section: 1, field: "summary" },
};

function useIsMobile() {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return mobile;
}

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
  const [chatOpen, setChatOpen] = useState(false);
  const [aiRequest, setAiRequest] = useState<{ action?: AiAction; text?: string; nonce: number } | null>(null);

  // Phones show one bottom sheet at a time: the AI chat or the section editor.
  const isMobile = useIsMobile();

  function toggleChat() {
    const next = !chatOpen;
    setChatOpen(next);
    if (next && isMobile) setSelected(null);
  }

  function selectSection(i: number | null) {
    setSelected(i);
    if (i !== null && isMobile) setChatOpen(false);
  }

  function askText(text: string) {
    setChatOpen(true);
    setSelected(null);
    setAiRequest({ text, nonce: Date.now() });
  }

  function askAi(action: AiAction) {
    setChatOpen(true);
    if (isMobile) setSelected(null);
    setAiRequest({ action, nonce: Date.now() });
  }

  function applyAi(action: AiAction, text: string): string {
    const { section, field } = AI_TARGET[action];
    const prev = cv[field];
    setCv((p) => ({ ...p, [field]: text }));
    if (!isMobile) setSelected(section);
    return prev;
  }

  function undoAi(action: AiAction, prev: string) {
    const { field } = AI_TARGET[action];
    setCv((p) => ({ ...p, [field]: prev }));
  }

  const aiTargets = Object.fromEntries(
    (Object.keys(AI_TARGET) as AiAction[]).map((a) => [
      a,
      { label: d.sections[AI_TARGET[a].section], current: cv[AI_TARGET[a].field] },
    ]),
  ) as Record<AiAction, AiTarget>;

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex items-center gap-3 border-b border-border px-3 py-2 md:px-4">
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

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            aria-pressed={chatOpen}
            aria-label={d.aiAssist}
            onClick={toggleChat}
            className={`${toolbarBtn} ${chatOpen ? "border-brand/60 bg-accent" : ""}`}
          >
            <Sparkles className="size-4 text-brand" aria-hidden="true" />
            <span className="hidden sm:inline">{d.aiAssist}</span>
          </button>
          <LanguageSwitcher
            locale={locale}
            label={t.nav.language}
            className="h-9 gap-1.5 px-1.5 sm:gap-2 sm:px-2"
          />
          <ThemeToggle
            theme={theme}
            labels={{ toLight: t.nav.toLight, toDark: t.nav.toDark }}
          />
        </div>
      </header>

      <div className="relative flex min-h-0 flex-1">
        <AiChat
          d={d}
          open={chatOpen}
          jobTitle={cv.jobTitle}
          targets={aiTargets}
          onApply={applyAi}
          onUndo={undoAi}
          onClose={() => setChatOpen(false)}
          request={aiRequest}
        />
        <div className="relative min-w-0 flex-1">
          <CvFlow
            cv={cv}
            template={template}
            templateName={t.home.templates[template]}
            sections={d.sections}
            theme={theme}
            selectedId={selected === null ? null : String(selected)}
            onSelect={(id) => selectSection(id === null ? null : Number(id))}
          />
          {isMobile && !chatOpen && selected === null && (
            <MobileAiBar d={d} onSend={askText} onOpen={toggleChat} />
          )}
          <SectionEditor
            d={d}
            cv={cv}
            selected={selected}
            onSelect={selectSection}
            templates={t.home.templates}
            template={template}
            onTemplate={setTemplate}
            onChange={(field, value) => setCv((prev) => ({ ...prev, [field]: value }))}
            onAskAi={askAi}
          />
        </div>

      </div>
    </div>
  );
}
