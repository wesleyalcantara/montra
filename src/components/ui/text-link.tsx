import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export function TextLink({ className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn("font-semibold text-brand-700 underline underline-offset-4 transition-colors hover:text-brand-900", className)}
      {...props}
    />
  );
}
