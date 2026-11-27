"use client";

import { useId, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { siteConfig } from "@/config/site";
import { slugify } from "@/lib/slug";
import { DemoDesktop, DemoPhone } from "./demo-pages";
import { ScaledMock } from "./scaled-mock";

const FALLBACK_NAME = "O seu negócio";

function BrowserBar({ address }: { address: string }) {
  return (
    <div className="flex items-center gap-3 border-b border-line bg-mist px-4 py-2.5" aria-hidden="true">
      <div className="flex gap-1.5">
        <span className="size-2.5 rounded-full bg-line-strong" />
        <span className="size-2.5 rounded-full bg-line-strong" />
        <span className="size-2.5 rounded-full bg-line-strong" />
      </div>
      <div className="min-w-0 flex-1 truncate rounded-md border border-line bg-white px-3 py-1 text-center text-xs text-muted">
        {address}
      </div>
    </div>
  );
}

/** Demonstração do hero: o nome escrito aparece de imediato na página de exemplo e no endereço. */
export function HeroDemo() {
  const inputId = useId();
  const [value, setValue] = useState("");
  const name = value.trim() || FALLBACK_NAME;
  const slug = slugify(value) || slugify(FALLBACK_NAME);

  return (
    <div className="min-w-0">
      <Label htmlFor={inputId}>Experimente: escreva o nome do seu negócio</Label>
      <Input
        id={inputId}
        className="mt-2"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        maxLength={40}
        placeholder="Ex.: Café da Maria"
        autoComplete="off"
      />
      <figure className="mt-8">
        <div className="relative pb-14">
          <div className="overflow-hidden rounded-2xl border border-line-strong bg-white shadow-float">
            <BrowserBar address={`${siteConfig.publicHost}/${slug}`} />
            <ScaledMock designWidth={720} aspect="720 / 450">
              <DemoDesktop name={name} />
            </ScaledMock>
          </div>
          <div className="absolute right-3 bottom-0 w-[26%] rounded-[1.25rem] bg-ink p-[5px] shadow-float sm:right-5 sm:rounded-[1.5rem]">
            <div className="overflow-hidden rounded-[1rem] sm:rounded-[1.2rem]">
              <ScaledMock designWidth={375} aspect="375 / 780">
                <DemoPhone name={name} />
              </ScaledMock>
            </div>
          </div>
        </div>
        <figcaption className="mt-3 text-sm text-muted">
          Exemplo ilustrativo: o nome e o endereço acompanham o que escrever.
        </figcaption>
      </figure>
    </div>
  );
}
