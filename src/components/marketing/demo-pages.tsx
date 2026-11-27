import type { CSSProperties } from "react";
import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/cn";

const STRIPES = Array.from({ length: 18 }, (_, index) => index);
const IMAGE_BLOCK = "grid place-items-center bg-brand-50 text-brand-300";

/** Atraso da animação de "montagem" da página (passos de 90 ms). */
const step = (n: number): CSSProperties => ({ animationDelay: `${Math.round(n * 90)}ms` });

/** Toldo: faixas alternadas com borda recortada. */
function Awning({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 720 48" className={cn("block h-auto w-full", className)} aria-hidden="true" focusable="false">
      {STRIPES.map((index) => (
        <path
          key={index}
          d={`M${index * 40} 0h40v28a20 20 0 0 1-40 0Z`}
          className={index % 2 === 0 ? "fill-brand-700" : "fill-brand-100"}
        />
      ))}
    </svg>
  );
}

const INFO_BLOCKS = ["Horário", "Morada", "Contactos"] as const;

/** Página de exemplo em formato computador (largura de desenho: 720 px). */
export function DemoDesktop({ name }: { name: string }) {
  return (
    <div className="h-full overflow-hidden bg-white text-ink">
      <Awning className="motion-safe:animate-awning" />
      <div className="flex items-center justify-between px-10 pt-4 motion-safe:animate-build" style={step(1)}>
        <span className="max-w-[60%] truncate text-sm font-bold">{name}</span>
        <span className="flex gap-6 text-xs text-muted">
          <span>Serviços</span>
          <span>Galeria</span>
          <span>Contactos</span>
        </span>
      </div>
      <div className="grid grid-cols-[1.15fr_1fr] items-center gap-8 px-10 pt-7">
        <div className="min-w-0">
          <div
            className="line-clamp-2 text-4xl leading-[1.05] font-extrabold tracking-tight [overflow-wrap:anywhere] motion-safe:animate-build"
            style={step(2)}
          >
            {name}
          </div>
          <div className="mt-3 text-sm text-muted motion-safe:animate-build" style={step(3)}>
            Serviços, horário e contactos num só sítio.
          </div>
          <div className="mt-5 flex gap-3 motion-safe:animate-build" style={step(4)}>
            <span className="rounded-control bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white">WhatsApp</span>
            <span className="rounded-control border border-line-strong px-5 py-2.5 text-sm font-semibold">Ligar</span>
          </div>
        </div>
        <div className={cn(IMAGE_BLOCK, "aspect-[4/3] rounded-xl motion-safe:animate-build")} style={step(3)}>
          <ImageIcon className="size-12" strokeWidth={1.5} />
        </div>
      </div>
      <div className="mt-8 grid grid-cols-3 gap-5 px-10">
        {INFO_BLOCKS.map((label, index) => (
          <div key={label} className="border-t border-line-strong pt-3 motion-safe:animate-build" style={step(5 + index * 0.5)}>
            <div className="text-xs font-semibold">{label}</div>
            <div className="mt-2 h-1.5 w-4/5 rounded-full bg-ink/10" />
            <div className="mt-1.5 h-1.5 w-3/5 rounded-full bg-ink/10" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** A mesma página em formato telemóvel (largura de desenho: 375 px). */
export function DemoPhone({ name }: { name: string }) {
  return (
    <div className="h-full overflow-hidden bg-white text-ink">
      <Awning className="motion-safe:animate-awning" />
      <div className="truncate px-5 pt-4 text-center text-sm font-bold motion-safe:animate-build" style={step(1)}>
        {name}
      </div>
      <div className={cn(IMAGE_BLOCK, "mx-5 mt-4 aspect-[16/11] rounded-xl motion-safe:animate-build")} style={step(2)}>
        <ImageIcon className="size-12" strokeWidth={1.5} />
      </div>
      <div className="px-5 pt-5">
        <div
          className="line-clamp-2 text-3xl leading-[1.05] font-extrabold tracking-tight [overflow-wrap:anywhere] motion-safe:animate-build"
          style={step(3)}
        >
          {name}
        </div>
        <div className="mt-3 text-sm text-muted motion-safe:animate-build" style={step(4)}>
          Serviços, horário e contactos num só sítio.
        </div>
        <div className="mt-5 space-y-2.5 motion-safe:animate-build" style={step(5)}>
          <div className="rounded-control bg-brand-700 py-3 text-center text-sm font-semibold text-white">WhatsApp</div>
          <div className="rounded-control border border-line-strong py-3 text-center text-sm font-semibold">Ligar</div>
        </div>
      </div>
      <div className="mt-6 space-y-4 px-5">
        {INFO_BLOCKS.slice(0, 2).map((label, index) => (
          <div key={label} className="border-t border-line-strong pt-3 motion-safe:animate-build" style={step(6 + index * 0.5)}>
            <div className="text-xs font-semibold">{label}</div>
            <div className="mt-2 h-1.5 w-4/5 rounded-full bg-ink/10" />
          </div>
        ))}
      </div>
    </div>
  );
}
