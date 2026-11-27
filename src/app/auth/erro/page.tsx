import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { ButtonLink } from "@/components/ui/button";
import { routes } from "@/config/site";

export const metadata: Metadata = { title: "Ligação inválida", robots: { index: false, follow: false } };

export default function AuthErrorPage() {
  return (
    <AuthShell
      title="Ligação inválida ou expirada"
      description="As ligações enviadas por email só funcionam uma vez e expiram ao fim de pouco tempo."
    >
      <div className="flex flex-col gap-3 sm:flex-row">
        <ButtonLink href={routes.forgotPassword}>Pedir nova ligação</ButtonLink>
        <ButtonLink href={routes.signIn} variant="secondary">
          Voltar a entrar
        </ButtonLink>
      </div>
    </AuthShell>
  );
}
