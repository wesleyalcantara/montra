import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { routes } from "@/config/site";

/** Marcador de posição até existir o texto final (revisto por um profissional). */
export function LegalPlaceholder({ title }: { title: string }) {
  return (
    <Container className="py-24">
      <div className="max-w-xl">
        <h1 className="text-4xl font-extrabold tracking-[-0.03em]">{title}</h1>
        <p className="mt-4 text-lg text-muted">
          Este documento ainda está em preparação e será publicado antes do lançamento da plataforma.
        </p>
        <ButtonLink href={routes.home} variant="secondary" className="mt-8">
          Voltar ao início
        </ButtonLink>
      </div>
    </Container>
  );
}
