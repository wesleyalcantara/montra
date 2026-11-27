import { siteConfig } from "@/config/site";
import { cn } from "@/lib/cn";

/** Toldo sobre uma montra: a ideia de "a sua loja na internet". */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" className={cn("size-7 shrink-0", className)} aria-hidden="true" focusable="false">
      <rect width="28" height="28" rx="8" className="fill-brand-700" />
      <path d="M6 12 8.2 7h11.6L22 12Z" fill="#fff" />
      <path d="M6 12a2.67 2.67 0 0 0 5.33 0 2.67 2.67 0 0 0 5.34 0 2.67 2.67 0 0 0 5.33 0Z" fill="#fff" />
      <rect x="8" y="16" width="12" height="6" rx="1.5" fill="#fff" fillOpacity=".55" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 text-xl font-extrabold tracking-[-0.03em] text-ink", className)}>
      <LogoMark />
      {siteConfig.name}
    </span>
  );
}
