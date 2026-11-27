import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { TextLink } from "@/components/ui/text-link";
import { routes } from "@/config/site";

export const metadata: Metadata = { title: "Recuperar palavra-passe", robots: { index: false, follow: false } };

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Recuperar palavra-passe"
      description="Indique o seu email e enviamos-lhe uma ligação para definir uma nova palavra-passe."
      footer={<TextLink href={routes.signIn}>Voltar a entrar</TextLink>}
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
