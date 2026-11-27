import { Check } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { routes } from "@/config/site";
import { HeroDemo } from "./hero-demo";

const assurances = ["Pronto em menos de 5 minutos", "Plano gratuito disponível", "Funciona bem no telemóvel"];

export function Hero() {
  return (
    <section aria-labelledby="hero-titulo">
      <Container className="grid grid-cols-1 gap-14 pt-12 pb-20 sm:pt-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center lg:gap-16 lg:pt-20 lg:pb-28">
        <div>
          <h1
            id="hero-titulo"
            className="text-[2.75rem] leading-[1.02] font-extrabold tracking-[-0.035em] sm:text-6xl lg:text-[4rem]"
          >
            Crie o site do seu negócio em poucos minutos.
          </h1>
          <p className="mt-6 max-w-[40ch] text-lg text-muted sm:text-xl">
            Sem programação, sem complicações e sem precisar contratar um profissional.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <ButtonLink href={routes.signUp} size="lg" className="sm:whitespace-nowrap">
              Criar o meu site gratuitamente
            </ButtonLink>
            <ButtonLink href="/#como-funciona" size="lg" variant="secondary" className="sm:whitespace-nowrap">
              Ver como funciona
            </ButtonLink>
          </div>
          <ul className="mt-9 space-y-2 text-[0.9375rem] text-muted">
            {assurances.map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <Check className="size-4 shrink-0 text-brand-700" strokeWidth={2.5} aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <HeroDemo />
      </Container>
    </section>
  );
}
