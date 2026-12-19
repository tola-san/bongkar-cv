"use client";

import { ArrowUp, Check, RotateCcw, Sparkles, Undo2, X } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";

import type { Dictionary } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";

export type AiAction = "summary" | "experience" | "skills" | "tailor";
export type AiTarget = { label: string; current: string };

const ACTIONS: readonly AiAction[] = ["summary", "experience", "skills", "tailor"];

// Loose keyword routing for the demo; a real model replaces this with the backend.
const KEYWORDS: Record<AiAction, RegExp> = {
  summary: /summar|profile|about|សង្ខេប/i,
  experience: /experience|job history|work|bullet|បទពិសោធន៍/i,
  skills: /skill|ជំនាញ/i,
  tailor: /tailor|job post|role|position|apply|ការងារ/i,
};

type Message =
  | { id: number; from: "user"; text: string }
  | {
      id: number;
      from: "ai";
      text: string;
      action?: AiAction;
      status?: "pending" | "applied" | "dismissed";
      prev?: string;
    };

/** Highlights [bracketed] placeholders the user still has to fill in. */
function Highlighted({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\[[^\]]+\])/).map((part, i) =>
        part.startsWith("[") && part.endsWith("]") ? (
          <mark key={i} className="rounded-md bg-brand/25 px-0.5 text-foreground">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

export function AiChat({
  d,
  open,
  jobTitle,
  targets,
  onApply,
  onUndo,
  onClose,
  request,
}: {
  /** Programmatic prompt (e.g. "Improve with AI" on a field); `nonce` makes repeats fire. */
  request?: { action?: AiAction; text?: string; nonce: number } | null;
  d: Dictionary["dashboard"];
  open: boolean;
  jobTitle: string;
  targets: Record<AiAction, AiTarget>;
  /** Writes the text into the CV and returns the value it replaced. */
  onApply: (action: AiAction, text: string) => string;
  onUndo: (action: AiAction, prev: string) => void;
  onClose: () => void;
}) {
  // Stays mounted while closed so the conversation survives close/reopen.
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const nextId = useRef(1);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [messages, thinking, open]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  function replyFor(action: AiAction): string {
    switch (action) {
      case "summary":
        return d.ai.summaryText.replace("{role}", jobTitle || d.ai.roleFallback);
      case "experience":
        return d.ai.experienceText;
      case "skills":
        return d.ai.skillsText;
      default:
        return d.ai.tailorText;
    }
  }

  function ask(text: string, action?: AiAction) {
    const trimmed = text.trim();
    if (!trimmed || thinking) return;
    const matched = action ?? ACTIONS.find((a) => KEYWORDS[a].test(trimmed));
    setMessages((m) => [...m, { id: nextId.current++, from: "user", text: trimmed }]);
    setInput("");
    setThinking(true);
    timer.current = setTimeout(() => {
      setMessages((m) => [
        ...m,
        matched
          ? {
              id: nextId.current++,
              from: "ai",
              text: replyFor(matched),
              action: matched,
              status: "pending",
            }
          : { id: nextId.current++, from: "ai", text: d.ai.chatFallback },
      ]);
      setThinking(false);
    }, 800);
  }

  const handledRequest = useRef(0);
  useEffect(() => {
    if (request && request.nonce !== handledRequest.current) {
      handledRequest.current = request.nonce;
      if (request.text) ask(request.text);
      else if (request.action) ask(d.ai[request.action], request.action);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request]);

  function patch(id: number, change: Partial<Extract<Message, { from: "ai" }>>) {
    setMessages((m) =>
      m.map((x) => (x.id === id && x.from === "ai" ? { ...x, ...change } : x)),
    );
  }

  function newChat() {
    if (timer.current) clearTimeout(timer.current);
    setThinking(false);
    setMessages([]);
    setInput("");
    inputRef.current?.focus();
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    ask(input);
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      ask(input);
    }
  }

  function renderSuggestion(msg: Extract<Message, { from: "ai" }>) {
    const action = msg.action!;
    const target = targets[action];
    const status = msg.status ?? "pending";
    // While pending, "current" is live; once handled, the card shows what was replaced.
    const before = status === "applied" ? (msg.prev ?? "") : target.current;
    return (
      <div className="overflow-hidden rounded-md border border-brand/40 bg-surface text-sm">
        <div className="flex items-center gap-2 border-b border-border px-3 py-2 text-xs font-medium">
          <Sparkles className="size-3.5 text-brand" aria-hidden="true" />
          {d.ai.chatSuggestion.replace("{section}", target.label)}
        </div>
        <div className="space-y-2 px-3 py-3">
          {before.trim() !== "" && (
            <div>
              <p className="mb-0.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                {d.ai.chatCurrent}
              </p>
              <p className="whitespace-pre-wrap text-muted-foreground line-through decoration-muted-foreground/40">
                {before}
              </p>
            </div>
          )}
          <div>
            <p className="mb-0.5 text-[10px] font-medium uppercase tracking-wide text-brand">
              {d.ai.chatSuggested}
            </p>
            <p className="whitespace-pre-wrap">
              <Highlighted text={msg.text} />
            </p>
          </div>
          <p className="text-xs text-muted-foreground">
            {status === "pending" && target.current.trim() !== ""
              ? d.ai.chatReplaces
              : d.ai.chatDemoNote}
          </p>
        </div>
        <div className="flex items-center gap-2 border-t border-border px-3 py-2">
          {status === "pending" && (
            <>
              <button
                type="button"
                onClick={() => {
                  const prev = onApply(action, msg.text);
                  patch(msg.id, { status: "applied", prev });
                }}
                className="inline-flex h-8 items-center gap-1 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground hover:brightness-95"
              >
                <Check className="size-3.5" aria-hidden="true" />
                {d.ai.chatApply}
              </button>
              <button
                type="button"
                onClick={() => patch(msg.id, { status: "dismissed" })}
                className="inline-flex h-8 items-center rounded-md border border-border px-3 text-xs hover:bg-accent"
              >
                {d.ai.chatDismiss}
              </button>
            </>
          )}
          {status === "applied" && (
            <>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-brand">
                <Check className="size-3.5" aria-hidden="true" />
                {d.ai.chatApplied}
              </span>
              <button
                type="button"
                onClick={() => {
                  onUndo(action, msg.prev ?? "");
                  patch(msg.id, { status: "pending", prev: undefined });
                }}
                className="ml-auto inline-flex h-8 items-center gap-1 rounded-md border border-border px-3 text-xs hover:bg-accent"
              >
                <Undo2 className="size-3.5" aria-hidden="true" />
                {d.ai.chatUndo}
              </button>
            </>
          )}
          {status === "dismissed" && (
            <span className="text-xs text-muted-foreground">{d.ai.chatDismissed}</span>
          )}
        </div>
      </div>
    );
  }

  return (
    <section
      aria-label={d.ai.chatTitle}
      aria-hidden={!open}
      inert={!open}
      className={cn(
        // Mobile: bottom sheet. Desktop (md+): docked column that pushes the canvas.
        "animate-in fade-in slide-in-from-bottom-6 duration-200 md:slide-in-from-bottom-0 md:slide-in-from-left-6",
        "z-40 flex-col overflow-hidden border-border bg-background",
        "absolute inset-x-0 bottom-0 max-h-[68dvh] rounded-t-md border-t shadow-2xl",
        "md:static md:max-h-none md:w-[22rem] md:shrink-0 md:rounded-none md:border-r md:border-t-0 md:shadow-none",
        open ? "flex" : "hidden",
      )}
    >
      <button
        type="button"
        aria-label={d.ai.chatClose}
        onClick={onClose}
        className="mx-auto mt-2 h-1.5 w-10 shrink-0 rounded-full bg-border md:hidden"
      />
      <header className="flex items-center justify-between gap-2 border-b border-border px-4 py-2.5">
        <h2 className="flex min-w-0 items-center gap-2 text-sm font-semibold">
          <Sparkles className="size-4 shrink-0 text-brand" aria-hidden="true" />
          <span className="truncate">{d.ai.chatTitle}</span>
          <span className="shrink-0 rounded-md border border-brand/40 bg-brand/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-foreground">
            {d.ai.demo}
          </span>
        </h2>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label={d.ai.chatNew}
            title={d.ai.chatNew}
            onClick={newChat}
            disabled={messages.length === 0 && !thinking}
            className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground disabled:opacity-40 disabled:hover:bg-transparent"
          >
            <RotateCcw className="size-4" />
          </button>
          <button
            type="button"
            aria-label={d.ai.chatClose}
            onClick={onClose}
            className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>
      </header>

      <div
        className="min-h-40 flex-1 space-y-3 overflow-y-auto px-4 py-4"
        role="log"
        aria-live="polite"
      >
        <div className="max-w-[85%] rounded-md bg-surface px-3.5 py-2 text-sm">
          {d.ai.chatWelcome}
        </div>

        {messages.map((msg) =>
          msg.from === "user" ? (
            <div
              key={msg.id}
              className="ml-auto max-w-[85%] whitespace-pre-wrap rounded-md bg-primary px-3.5 py-2 text-sm text-primary-foreground"
            >
              {msg.text}
            </div>
          ) : msg.action ? (
            <div key={msg.id}>{renderSuggestion(msg)}</div>
          ) : (
            <div
              key={msg.id}
              className="max-w-[85%] rounded-md bg-surface px-3.5 py-2 text-sm"
            >
              {msg.text}
            </div>
          ),
        )}

        {thinking && (
          <div
            role="status"
            className="inline-flex animate-pulse rounded-md bg-surface px-3.5 py-2 text-sm text-muted-foreground"
          >
            {d.ai.working}
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="flex gap-1.5 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:flex-wrap md:overflow-visible [&::-webkit-scrollbar]:hidden">
        {ACTIONS.map((a) => (
          <button
            key={a}
            type="button"
            disabled={thinking}
            onClick={() => ask(d.ai[a], a)}
            className="shrink-0 rounded-md border border-border px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-brand/60 hover:text-foreground disabled:opacity-50"
          >
            {d.ai[a]}
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} className="border-t border-border p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="flex items-end gap-2 rounded-md border border-input bg-transparent px-3 py-2 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
          <textarea
            ref={inputRef}
            data-bare
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            rows={1}
            placeholder={d.ai.chatPlaceholder}
            aria-label={d.ai.chatPlaceholder}
            className="max-h-28 min-h-6 flex-1 resize-none bg-transparent text-base outline-none field-sizing-content placeholder:text-muted-foreground md:text-sm"
          />
          <button
            type="submit"
            aria-label={d.ai.chatSend}
            disabled={!input.trim() || thinking}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground transition-[filter,opacity] hover:brightness-95 disabled:opacity-40"
          >
            <ArrowUp className="size-4" />
          </button>
        </div>
      </form>
    </section>
  );
}
