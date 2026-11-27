import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { routes } from "@/config/site";

export function FinalCta() {
  return (
    <section aria-labelledby="cta-final-titulo" className="bg-brand-700 text-white">
      <Container className="flex flex-col gap-8 py-16 sm:py-20 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <h2 id="cta-final-titulo" className="text-3xl leading-[1.1] font-extrabold tracking-[-0.03em] sm:text-4xl">
            Tenha a página do seu negócio ainda hoje.
          </h2>
          <p className="mt-3 text-lg text-white/80">
            Crie a conta, escolha um modelo e publique quando estiver pronto.
          </p>
        </div>
        <ButtonLink href={routes.signUp} size="lg" variant="inverted" className="shrink-0">
          Criar o meu site gratuitamente
        </ButtonLink>
      </Container>
    </section>
  );
}
