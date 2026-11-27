import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { routes } from "@/config/site";

export default function NotFound() {
  return (
    <Container className="grid min-h-[60vh] place-items-center py-24">
      <div className="max-w-md">
        <h1 className="text-4xl font-extrabold tracking-[-0.03em]">Esta página não existe</h1>
        <p className="mt-3 text-lg text-muted">O endereço pode estar errado ou a página já não está disponível.</p>
        <ButtonLink href={routes.home} className="mt-8">
          Voltar ao início
        </ButtonLink>
      </div>
    </Container>
  );
}
