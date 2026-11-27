import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

interface ScaledMockProps {
  /** Largura (px) em que a página é desenhada antes de ser reduzida ao contentor. */
  designWidth: number;
  /** Proporção do ecrã, ex.: "720 / 450". */
  aspect: string;
  className?: string;
  children: ReactNode;
}

/** Mostra uma página "real" em miniatura. Decorativo: o texto equivalente está na legenda. */
export function ScaledMock({ designWidth, aspect, className, children }: ScaledMockProps) {
  return (
    <div className={cn("mock-frame", className)} style={{ aspectRatio: aspect }} aria-hidden="true">
      <div className="mock-scale h-full" style={{ "--design-w": designWidth } as CSSProperties}>
        {children}
      </div>
    </div>
  );
}
