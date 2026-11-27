import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "h-12 w-full rounded-control border border-line-strong bg-white px-4 text-base text-ink transition-colors placeholder:text-muted/70 hover:border-ink focus-visible:border-brand-600 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-brand-600/30 disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
