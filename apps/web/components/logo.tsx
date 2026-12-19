import { cn } from "@/lib/utils";

export function LogoBrand({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 256 256"
      aria-hidden="true"
      className={cn("size-8", className)}
    >
      <rect width="256" height="256" rx="64" style={{ fill: "var(--logo-tile)" }} />
      <path
        d="M84 56H134a34 34 0 0 1 0 68H84M84 124H146a40 40 0 0 1 0 80H84Z"
        fill="none"
        style={{ stroke: "var(--logo-icon)" }}
        strokeWidth="22"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M112 90H132M112 150H146M112 178H132"
        fill="none"
        style={{ stroke: "var(--logo-icon)" }}
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d="M206 40Q209 62 230 64 209 66 206 88 203 66 182 64 203 62 206 40Z"
        style={{ fill: "var(--logo-icon)" }}
      />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-lg font-semibold tracking-tight ",
        className,
      )}
    >
      <LogoBrand />
      <span>
        Bongkar <span className="text-brand">CV</span>
      </span>
    </span>
  );
}
