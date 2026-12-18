import { cn } from "@/lib/utils";

export function LogoBrand({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={cn("size-8", className)}
    >
      <rect width="32" height="32" rx="8" style={{ fill: "var(--logo-tile)" }} />
      <g
        fill="none"
        style={{ stroke: "var(--logo-icon)" }}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M10 5.5h8.5l5 5v14a1.5 1.5 0 0 1-1.5 1.5H10a1.5 1.5 0 0 1-1.5-1.5V7A1.5 1.5 0 0 1 10 5.5z" />
        <path d="M18.5 5.5v5h5" />
        <path d="M12.5 15.5h6M12.5 20h3" />
      </g>
      <path
        d="M23.5 17.5q.7 5.3 6 6-5.3.7-6 6-.7-5.3-6-6 5.3-.7 6-6z"
        style={{ fill: "var(--logo-icon)", stroke: "var(--logo-tile)" }}
        strokeWidth="1.6"
        strokeLinejoin="round"
        paintOrder="stroke"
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
