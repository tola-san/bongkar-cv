"use client";

import { ArrowRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { createPortal } from "react-dom";

import { LanguageList } from "@/components/language-switcher";
import { buttonVariants } from "@/components/ui/button";
import type { Locale } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";

type NavLink = { readonly href: string; readonly label: string };

export function MobileMenu({
  links,
  cta,
  openLabel,
  closeLabel,
  locale,
  languageLabel,
}: {
  links: readonly NavLink[];
  cta: string;
  openLabel: string;
  closeLabel: string;
  locale: Locale;
  languageLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  // True while the panel was opened by hovering (not clicked): leaving it closes it again.
  const hoverOpened = useRef(false);
  const leaveTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  const close = () => {
    clearTimeout(leaveTimer.current);
    hoverOpened.current = false;
    setOpen(false);
  };
  const hoverOpen = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(leaveTimer.current);
    if (!open) {
      hoverOpened.current = true;
      setOpen(true);
    }
  };
  // Leaving the button gives a generous grace period (wide screens put the
  // panel a gap away from the button); leaving the panel itself closes quickly.
  const hoverLeave = (delay: number) => (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || !hoverOpened.current) return;
    clearTimeout(leaveTimer.current);
    leaveTimer.current = setTimeout(close, delay);
  };
  const item = (i: number) => ({
    style: { transitionDelay: open ? `${120 + i * 50}ms` : "0ms" },
    className: cn(
      "transition-all duration-300 ease-out motion-reduce:transition-none",
      open ? "translate-x-0 opacity-100" : "translate-x-6 opacity-0",
    ),
  });

  const panel = (
    <div className={cn("fixed inset-0 z-[60]", !open && "pointer-events-none")}>
      <div
        onClick={close}
        aria-hidden="true"
        className={cn(
          "absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300 motion-reduce:transition-none",
          open ? "opacity-100" : "opacity-0",
        )}
      />
      <aside
        id="side-menu"
        aria-label="Menu"
        aria-hidden={!open}
        inert={!open}
        onPointerEnter={(e) => e.pointerType === "mouse" && clearTimeout(leaveTimer.current)}
        onPointerLeave={hoverLeave(250)}
        className={cn(
          "absolute inset-y-0 right-0 flex w-[min(20rem,85vw)] flex-col border-l border-border bg-surface shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
          open ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="flex h-16 items-center justify-end border-b border-border px-6">
          <button
            type="button"
            aria-label={closeLabel}
            onClick={close}
            className="inline-flex size-10 items-center justify-center rounded-md border border-border hover:bg-accent"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-6">
          <ul className="flex flex-col gap-1">
            {links.map((l, i) => (
              <li key={l.href} {...item(i)}>
                <Link
                  href={l.href}
                  onClick={close}
                  className="group flex items-center justify-between rounded-md px-3 py-2.5 text-lg font-medium text-foreground transition-all duration-200 hover:translate-x-1 hover:bg-accent hover:text-brand"
                >
                  {l.label}
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 -translate-x-2 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100"
                  />
                </Link>
              </li>
            ))}
          </ul>

          <div {...item(links.length)} className={cn(item(links.length).className, "mt-8")}>
            <p className="mb-2 px-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {languageLabel}
            </p>
            <LanguageList locale={locale} label={languageLabel} onChanged={close} />
          </div>
        </div>

        <div
          {...item(links.length + 1)}
          className={cn(item(links.length + 1).className, "border-t border-border p-4")}
        >
          <Link
            href="/dashboard"
            onClick={close}
            className={cn(buttonVariants(), "w-full rounded-md")}
          >
            {cta}
          </Link>
        </div>
      </aside>
    </div>
  );

  return (
    <>
      <button
        type="button"
        aria-label={open ? closeLabel : openLabel}
        aria-expanded={open}
        aria-controls="side-menu"
        onPointerEnter={hoverOpen}
        onPointerLeave={hoverLeave(900)}
        onClick={() => {
          // A click on a hover-opened panel pins it open instead of closing it.
          if (hoverOpened.current) hoverOpened.current = false;
          else if (open) close();
          else setOpen(true);
        }}
        className="inline-flex size-10 items-center justify-center rounded-md border border-border text-foreground hover:bg-accent md:hidden"
      >
        <Menu className="size-5" />
      </button>
      {mounted && createPortal(panel, document.body)}
    </>
  );
}
