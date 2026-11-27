import type { ReactNode } from "react";
import type { TemplateId } from "@/config/templates";
import { ScaledMock } from "./scaled-mock";

/*
 * Miniaturas ilustrativas: cada uma mostra a identidade de um modelo.
 * Os modelos reais (componentes que recebem os dados do utilizador) chegam na Fase 5.
 */

const minimal = (
  <div className="h-full bg-white p-6 text-[#18181b]">
    <div className="flex items-center justify-between text-xs">
      <span className="font-semibold">Nome do negócio</span>
      <span className="text-[#18181b]/65">Contactos</span>
    </div>
    <div className="mt-12 text-3xl leading-[1.1] font-light tracking-tight">Uma frase simples e clara.</div>
    <div className="mt-5 space-y-2">
      <div className="h-2 w-4/5 rounded-full bg-[#18181b]/10" />
      <div className="h-2 w-3/5 rounded-full bg-[#18181b]/10" />
    </div>
    <div className="mt-6 w-max rounded-full bg-[#18181b] px-4 py-2 text-xs font-medium text-white">Contactar</div>
    <div className="mt-8 grid grid-cols-3 gap-2">
      <div className="aspect-square rounded-md bg-[#18181b]/[0.06]" />
      <div className="aspect-square rounded-md bg-[#18181b]/[0.1]" />
      <div className="aspect-square rounded-md bg-[#18181b]/[0.06]" />
    </div>
  </div>
);

const elegant = (
  <div className="h-full bg-[#1a1620] p-6 text-center text-[#efe6d4]">
    <div className="text-xs tracking-[0.3em] text-[#c9a96a]">NOME DO NEGÓCIO</div>
    <div className="mx-auto mt-3 h-px w-10 bg-[#c9a96a]/60" />
    <div className="mt-12 font-serif text-3xl leading-[1.15]">Elegância em cada detalhe</div>
    <div className="mx-auto mt-5 w-4/5 space-y-2">
      <div className="mx-auto h-2 w-full rounded-full bg-[#efe6d4]/10" />
      <div className="mx-auto h-2 w-2/3 rounded-full bg-[#efe6d4]/10" />
    </div>
    <div className="mx-auto mt-6 w-max rounded-full border border-[#c9a96a] px-5 py-2 text-xs tracking-[0.2em] text-[#c9a96a]">
      CONTACTAR
    </div>
    <div className="mt-8 grid grid-cols-2 gap-2">
      <div className="aspect-[4/3] rounded-md border border-[#c9a96a]/30 bg-[linear-gradient(135deg,#2c2432,#4a3a52)]" />
      <div className="aspect-[4/3] rounded-md border border-[#c9a96a]/30 bg-[linear-gradient(135deg,#4a3a52,#2c2432)]" />
    </div>
  </div>
);

const commercial = (
  <div className="h-full bg-[#f1f4f9]">
    <div className="flex items-center justify-between bg-[#1e3a8a] px-5 py-3 text-xs text-white">
      <span className="font-semibold">Nome da empresa</span>
      <span className="rounded-md bg-white px-3 py-1 font-semibold text-[#1e3a8a]">Pedir contacto</span>
    </div>
    <div className="grid grid-cols-2 items-center gap-4 p-5">
      <div>
        <div className="text-xl leading-tight font-bold text-[#0f172a]">Soluções para o seu negócio</div>
        <div className="mt-3 space-y-1.5">
          <div className="h-1.5 w-full rounded-full bg-[#0f172a]/15" />
          <div className="h-1.5 w-4/5 rounded-full bg-[#0f172a]/15" />
        </div>
        <div className="mt-4 w-max rounded-md bg-[#1e3a8a] px-3 py-1.5 text-xs font-semibold text-white">Saber mais</div>
      </div>
      <div className="aspect-square rounded-lg bg-[linear-gradient(135deg,#9db1de,#1e3a8a)]" />
    </div>
    <div className="grid grid-cols-3 gap-2 px-5">
      {[0, 1, 2].map((item) => (
        <div key={item} className="rounded-lg bg-white p-3">
          <div className="size-5 rounded-md bg-[#1e3a8a]/15" />
          <div className="mt-2 h-1.5 w-3/4 rounded-full bg-[#0f172a]/20" />
          <div className="mt-1.5 h-1.5 w-1/2 rounded-full bg-[#0f172a]/10" />
        </div>
      ))}
    </div>
  </div>
);

const creative = (
  <div className="relative h-full overflow-hidden bg-[#fff1d6] p-6 text-[#2b1b3d]">
    <div className="flex items-center justify-between text-xs font-bold">
      <span>nome.</span>
      <span className="rounded-full bg-[#2b1b3d] px-3 py-1 text-white">Falar</span>
    </div>
    <div className="mt-8 text-4xl leading-[0.95] font-black tracking-tight">Cores, formas e ideias.</div>
    <div className="relative mt-8 h-36">
      <div className="absolute top-3 left-0 h-28 w-24 -rotate-6 rounded-2xl bg-[linear-gradient(160deg,#ff8a65,#ff3d71)]" />
      <div className="absolute top-0 left-20 h-32 w-24 rotate-3 rounded-2xl bg-[linear-gradient(160deg,#8b5cf6,#4f46e5)]" />
      <div className="absolute top-5 left-40 h-28 w-24 -rotate-3 rounded-2xl bg-[linear-gradient(160deg,#2dd4bf,#0ea5e9)]" />
      <div className="absolute top-8 right-0 size-14 rounded-full bg-[#ffd23f]" />
    </div>
  </div>
);

const simple = (
  <div className="h-full bg-white p-6 text-center text-[#111827]">
    <div className="text-xl font-bold">Nome do negócio</div>
    <div className="mt-1 text-xs text-[#111827]/70">Horário de funcionamento</div>
    <div className="mt-7 space-y-3">
      <div className="rounded-xl bg-[#25d366] py-3 text-sm font-bold text-[#052e16]">WhatsApp</div>
      <div className="rounded-xl bg-[#111827] py-3 text-sm font-bold text-white">Ligar agora</div>
    </div>
    <div className="mt-6 space-y-3 rounded-xl bg-[#f3f4f6] p-4 text-left">
      <div className="h-2 w-1/3 rounded-full bg-[#111827]/25" />
      <div className="h-2 w-full rounded-full bg-[#111827]/10" />
      <div className="h-2 w-3/4 rounded-full bg-[#111827]/10" />
    </div>
  </div>
);

const thumbnails: Record<TemplateId, ReactNode> = {
  minimalista: minimal,
  elegante: elegant,
  comercial: commercial,
  criativo: creative,
  simples: simple,
};

export function TemplateThumbnail({ id }: { id: TemplateId }) {
  return (
    <div className="overflow-hidden rounded-xl border border-line-strong">
      <ScaledMock designWidth={300} aspect="300 / 360">
        {thumbnails[id]}
      </ScaledMock>
    </div>
  );
}
