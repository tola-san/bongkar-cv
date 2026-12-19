"use client";

import { Check, ChevronDown } from "lucide-react";
import { useTransition } from "react";

import { setLocale } from "@/app/actions";
import { Flag } from "@/components/flags";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LOCALES, LOCALE_LABELS, type Locale } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";

export function LanguageSwitcher({
  locale,
  label,
  className,
}: {
  locale: Locale;
  label: string;
  className?: string;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={label}
        disabled={pending}
        className={cn(
          "inline-flex h-8 items-center gap-2 rounded-md border border-border px-2 text-sm text-foreground transition-colors hover:bg-accent disabled:opacity-60",
          className,
        )}
      >
        <Flag locale={locale} className="h-5 w-7 shrink-0 rounded-[3px]" />
        <span className="uppercase sm:hidden">{locale}</span>
        <span className="hidden sm:inline">{LOCALE_LABELS[locale]}</span>
        <ChevronDown className="size-4 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="min-w-40 bg-background/80 rounded-md"
      >
        {LOCALES.map((l) => (
          <DropdownMenuItem
            key={l}
            onClick={() => startTransition(() => setLocale(l))}
            className="gap-2"
          >
            <Flag locale={l} className="h-4 w-6 rounded-[2px]" />
            <span className="flex-1">{LOCALE_LABELS[l]}</span>
            {l === locale && <Check className="size-4 " />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Inline language picker for use inside the side panel. */
export function LanguageList({
  locale,
  label,
  onChanged,
}: {
  locale: Locale;
  label: string;
  onChanged?: () => void;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <div role="group" aria-label={label} className="grid gap-1">
      {LOCALES.map((l) => (
        <button
          key={l}
          type="button"
          disabled={pending}
          aria-pressed={l === locale}
          onClick={() =>
            startTransition(async () => {
              await setLocale(l);
              onChanged?.();
            })
          }
          className={cn(
            "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors hover:bg-accent disabled:opacity-60",
            l === locale ? "text-foreground" : "text-muted-foreground",
          )}
        >
          <Flag locale={l} className="h-4 w-6 shrink-0 rounded-[2px]" />
          <span className="flex-1 text-left">{LOCALE_LABELS[l]}</span>
          {l === locale && <Check className="size-4 text-brand" />}
        </button>
      ))}
    </div>
  );
}
