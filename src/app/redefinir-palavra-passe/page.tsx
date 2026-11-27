import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { ButtonLink } from "@/components/ui/button";
import { routes } from "@/config/site";
import { getSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Nova palavra-passe", robots: { index: false, follow: false } };

/** Só mostra o formulário se a ligação do email criou uma sessão de recuperação válida. */
async function ResetGate() {
  const user = await getSessionUser();
  if (!user) {
    return (
      <div className="space-y-5">
        <p className="text-muted">A ligação expirou ou já foi utilizada. Peça uma nova ligação de recuperação.</p>
        <ButtonLink href={routes.forgotPassword}>Pedir nova ligação</ButtonLink>
      </div>
    );
  }
  return <ResetPasswordForm />;
}

export default function ResetPasswordPage() {
  return (
    <AuthShell title="Nova palavra-passe" description="Escolha uma palavra-passe nova para a sua conta.">
      <Suspense fallback={<p className="text-muted">A carregar…</p>}>
        <ResetGate />
      </Suspense>
    </AuthShell>
  );
}
