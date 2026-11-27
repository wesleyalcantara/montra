import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";
import { cn } from "@/lib/cn";

const tones = { white: "bg-white", mist: "bg-mist" } as const;

interface SectionProps {
  id?: string;
  /** id do título da secção (acessibilidade). */
  labelledBy?: string;
  tone?: keyof typeof tones;
  className?: string;
  children: ReactNode;
}

export function Section({ id, labelledBy, tone = "white", className, children }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn("scroll-mt-20 py-20 sm:py-28", tones[tone], className)}
    >
      <Container>{children}</Container>
    </section>
  );
}
