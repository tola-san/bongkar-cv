"use client";

import { ArrowUp, Sparkles } from "lucide-react";
import { useState, type FormEvent } from "react";

import type { Dictionary } from "@/lib/i18n/dictionaries";

/**
 * Phone-only AI composer pinned to the bottom of the board, so you can ask the AI
 * without first opening the assistant. Sending hands the text to the chat sheet.
 */
export function MobileAiBar({
  d,
  onSend,
  onOpen,
}: {
  d: Dictionary["dashboard"];
  onSend: (text: string) => void;
  onOpen: () => void;
}) {
  const [text, setText] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    const value = text.trim();
    if (!value) return onOpen();
    onSend(value);
    setText("");
  }

  return (
    <form
      onSubmit={submit}
      className="absolute inset-x-3 bottom-3 z-30 flex items-center gap-2 rounded-md border border-border bg-background/95 py-1.5 pl-4 pr-1.5 shadow-xl backdrop-blur focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 md:hidden"
    >
      <Sparkles className="size-4 shrink-0 text-brand" aria-hidden="true" />
      <input
        data-bare
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={d.ai.chatPlaceholder}
        aria-label={d.ai.chatPlaceholder}
        enterKeyHint="send"
        className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
      />
      <button
        type="submit"
        aria-label={text.trim() ? d.ai.chatSend : d.aiAssist}
        className="inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground transition-[filter] hover:brightness-95"
      >
        <ArrowUp className="size-4" />
      </button>
    </form>
  );
}
