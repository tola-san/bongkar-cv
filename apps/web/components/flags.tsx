import type { Locale } from "@/lib/i18n/dictionaries";

// Inline SVG flags: emoji flags do not render on Windows.
function FlagUK({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 40" aria-hidden="true" className={className}>
      <clipPath id="uk-clip">
        <rect width="60" height="40" rx="4" />
      </clipPath>
      <g clipPath="url(#uk-clip)">
        <rect width="60" height="40" fill="#012169" />
        <path d="M0 0l60 40M60 0L0 40" stroke="#fff" strokeWidth="8" />
        <path d="M0 0l60 40M60 0L0 40" stroke="#C8102E" strokeWidth="3" />
        <path d="M30 0v40M0 20h60" stroke="#fff" strokeWidth="13" />
        <path d="M30 0v40M0 20h60" stroke="#C8102E" strokeWidth="8" />
      </g>
    </svg>
  );
}

function FlagKH({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 40" aria-hidden="true" className={className}>
      <clipPath id="kh-clip">
        <rect width="60" height="40" rx="4" />
      </clipPath>
      <g clipPath="url(#kh-clip)">
        <rect width="60" height="40" fill="#032EA1" />
        <rect y="10" width="60" height="20" fill="#E00025" />
        <g fill="#fff">
          <path d="M16 27h28v-2h-1.5v-3H41v-3h-1.5v-2.5h-2V14h-1.5v2h-1.5v-3.5h-1.8V10h-1.4v2.5H28V10h-1.4v2.5h-1.8V16h-1.5v-2H22v2.5h-2V19h-1.5v3H17v3h-1z" />
        </g>
      </g>
    </svg>
  );
}

export function Flag({ locale, className }: { locale: Locale; className?: string }) {
  return locale === "km" ? <FlagKH className={className} /> : <FlagUK className={className} />;
}
